/**
 * Satsang real-time service (WebSocket, path /ws).
 *
 * Security (Medium item 7):
 *  - Handshake: Origin must be on the allow-list (ALLOWED_ORIGINS, else FRONTEND_URL, the Vercel
 *    site and, outside production, localhost). The session token travels in the
 *    Sec-WebSocket-Protocol header (`dharmasetu.v1, <token>`) so it never lands in URLs or logs,
 *    and is verified like the REST middleware: HS256, not revoked, not a 2FA-pending temp
 *    token, user still exists. Failures get a plain HTTP 401/403 and no socket.
 *  - Frames: 16 KB max payload, text JSON only, strict schema (type, roomId, text <= 2,000 chars,
 *    HTML stripped by the Satsang service).
 *  - Rate limit per connection: token bucket (burst 5, refill 5/s) plus 60 messages a minute.
 *    Over the minute cap, or after repeated bursts, the socket is closed with code 4029.
 *  - Rooms: a socket may subscribe only to a circle that exists and that the user may read
 *    (public: any signed-in user; private: members). Sending and typing need membership.
 *  - Heartbeat: ping every 30 s; sockets that miss a pong are terminated. Sockets are closed
 *    with code 4001 when the access token expires, so the client reconnects with a fresh one.
 *
 * Events: new_message, new_post, new_reply, circle_update, presence (distinct people online), typing.
 */
import { WebSocketServer, WebSocket } from 'ws';
import logger from '../logger.js';
import { verifySessionToken } from './satsangAuth.js';
import { satsangService, SATSANG_LIMITS } from './satsangService.js';
import { satsangEvents, presenceRegistry } from './satsangRealtime.js';

export const WS_PATH = '/ws';
export const WS_PROTOCOL = 'dharmasetu.v1';
export const VERCEL_ORIGIN = 'https://dharmasetu-prod-website.vercel.app';
export const WS_LIMITS = Object.freeze({
    maxPayload: 16 * 1024,
    burst: 5,
    refillPerSecond: 5,
    perMinute: 60,
    maxBurstStrikes: 10,
    heartbeatMs: 30_000,
});
export const WS_CLOSE = Object.freeze({
    TOKEN_EXPIRED: 4001,
    RATE_LIMITED: 4029,
    UNSUPPORTED: 1003,
});

const DEV_ORIGINS = [
    'http://localhost:3000', 'http://127.0.0.1:3000',
    'http://localhost:5173', 'http://127.0.0.1:5173',
    'http://localhost:4173', 'http://127.0.0.1:4173',
];

const isProduction = () => process.env.NODE_ENV === 'production';
const trimOrigin = (o) => String(o).trim().replace(/\/+$/, '');

/** ALLOWED_ORIGINS (comma-separated) wins; otherwise FRONTEND_URL + Vercel site (+ localhost outside production). */
export function getAllowedOrigins() {
    const fromEnv = (process.env.ALLOWED_ORIGINS || '').split(',').map(trimOrigin).filter(Boolean);
    if (fromEnv.length) return new Set(fromEnv);
    const list = new Set([VERCEL_ORIGIN]);
    if (process.env.FRONTEND_URL) list.add(trimOrigin(process.env.FRONTEND_URL));
    if (isProduction()) list.add('https://dharmasetu.com');
    else DEV_ORIGINS.forEach((o) => list.add(o));
    return list;
}

export function isOriginAllowed(origin) {
    // Browsers always send Origin; only non-browser tools omit it. Allow those outside production.
    if (!origin) return !isProduction();
    return getAllowedOrigins().has(trimOrigin(origin));
}

/** Pull the session token out of `Sec-WebSocket-Protocol: dharmasetu.v1, <token>`. */
function tokenFromProtocols(header) {
    if (!header) return null;
    const parts = String(header).split(',').map((s) => s.trim()).filter(Boolean);
    if (!parts.includes(WS_PROTOCOL)) return null;
    return parts.find((p) => p !== WS_PROTOCOL) || null;
}

function rejectUpgrade(socket, status, reason) {
    const text = { 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found' }[status] || 'Bad Request';
    try {
        socket.write(`HTTP/1.1 ${status} ${text}\r\nConnection: close\r\nContent-Type: text/plain\r\nContent-Length: ${Buffer.byteLength(reason)}\r\n\r\n${reason}`);
    } catch { /* socket already gone */ }
    socket.destroy();
}

// --- Packet schema ---------------------------------------------------------
const PACKET_TYPES = new Set(['join_room', 'leave_room', 'chat_message', 'typing', 'ping']);
const isRoomId = (v) => Number.isSafeInteger(v) && v > 0;

/** Returns { ok: true, packet } or { ok: false, message }. */
export function validatePacket(raw) {
    let packet;
    try {
        packet = JSON.parse(raw);
    } catch {
        return { ok: false, message: 'Messages must be JSON.' };
    }
    if (!packet || typeof packet !== 'object' || Array.isArray(packet)) return { ok: false, message: 'Messages must be JSON objects.' };
    if (typeof packet.type !== 'string' || !PACKET_TYPES.has(packet.type)) return { ok: false, message: 'Unknown message type.' };
    const out = { type: packet.type };
    if (packet.type === 'ping') return { ok: true, packet: out };
    if (packet.type === 'typing') {
        out.isTyping = packet.isTyping === true;
        return { ok: true, packet: out };
    }
    const roomId = typeof packet.roomId === 'string' && /^\d{1,15}$/.test(packet.roomId) ? Number(packet.roomId) : packet.roomId;
    if (!isRoomId(roomId)) return { ok: false, message: 'roomId must be a positive integer.' };
    out.roomId = roomId;
    if (packet.type === 'chat_message') {
        if (typeof packet.text !== 'string' || !packet.text.trim()) return { ok: false, message: 'Message text is required.' };
        if (packet.text.length > SATSANG_LIMITS.textMax) return { ok: false, message: `Messages must be ${SATSANG_LIMITS.textMax} characters or fewer.` };
        out.text = packet.text;
        if (packet.clientId !== undefined) {
            if (typeof packet.clientId !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(packet.clientId)) return { ok: false, message: 'Invalid clientId.' };
            out.clientId = packet.clientId;
        }
    }
    return { ok: true, packet: out };
}

// --- State -----------------------------------------------------------------
let wss = null;
let heartbeatTimer = null;
let upgradeHandler = null;
let attachedServer = null;
const rooms = new Map(); // circleId -> Set<ws>
const meta = new Map(); // ws -> { user, roomId, isMember, bucket, minute, strikes, isAlive, expiryTimer }
const eventHandlers = [];

const send = (ws, payload) => {
    if (ws.readyState !== WebSocket.OPEN) return;
    try {
        ws.send(JSON.stringify(payload));
    } catch (err) {
        logger.warn({ err: err.message }, 'Failed to send WebSocket message');
    }
};
const sendError = (ws, code, message) => send(ws, { type: 'error', code, message });

function broadcast(roomId, payload, except = null) {
    const set = rooms.get(roomId);
    if (!set) return;
    const data = JSON.stringify(payload);
    for (const client of set) {
        if (client === except || client.readyState !== WebSocket.OPEN) continue;
        try {
            client.send(data);
        } catch (err) {
            logger.warn({ err: err.message }, 'WebSocket broadcast failed');
        }
    }
}

const presencePayload = (roomId) => ({ type: 'presence', roomId, online: presenceRegistry.count(roomId) });

function leaveCurrentRoom(ws) {
    const m = meta.get(ws);
    if (!m || !m.roomId) return;
    const roomId = m.roomId;
    const set = rooms.get(roomId);
    if (set) {
        set.delete(ws);
        if (set.size === 0) rooms.delete(roomId);
    }
    presenceRegistry.remove(roomId, m.user.id);
    m.roomId = null;
    m.isMember = false;
    broadcast(roomId, presencePayload(roomId));
}

/** Token bucket + per-minute cap. Returns 'ok', 'drop' or 'close'. */
function takeToken(m) {
    const now = Date.now();
    if (now - m.minute.start >= 60_000) m.minute = { start: now, count: 0 };
    m.minute.count += 1;
    if (m.minute.count > WS_LIMITS.perMinute) return 'close';
    const elapsed = (now - m.bucket.last) / 1000;
    m.bucket.tokens = Math.min(WS_LIMITS.burst, m.bucket.tokens + elapsed * WS_LIMITS.refillPerSecond);
    m.bucket.last = now;
    if (m.bucket.tokens < 1) {
        m.strikes += 1;
        return m.strikes > WS_LIMITS.maxBurstStrikes ? 'close' : 'drop';
    }
    m.bucket.tokens -= 1;
    return 'ok';
}

async function handlePacket(ws, packet) {
    const m = meta.get(ws);
    if (!m) return;
    switch (packet.type) {
        case 'ping':
            send(ws, { type: 'pong', at: Date.now() });
            return;

        case 'join_room': {
            const access = await satsangService.subscriptionAccess(packet.roomId, m.user);
            if (!access.allowed) {
                sendError(ws, access.reason, access.reason === 'not_found' ? 'That circle does not exist.' : 'Only members can open this circle.');
                return;
            }
            if (ws.readyState !== WebSocket.OPEN) return;
            if (m.roomId !== packet.roomId) {
                leaveCurrentRoom(ws);
                if (!rooms.has(packet.roomId)) rooms.set(packet.roomId, new Set());
                rooms.get(packet.roomId).add(ws);
                presenceRegistry.add(packet.roomId, m.user.id);
                m.roomId = packet.roomId;
            }
            m.isMember = access.isMember;
            send(ws, { type: 'joined_room', roomId: packet.roomId, isMember: access.isMember, online: presenceRegistry.count(packet.roomId) });
            broadcast(packet.roomId, presencePayload(packet.roomId), ws);
            return;
        }

        case 'leave_room':
            if (m.roomId === packet.roomId) leaveCurrentRoom(ws);
            send(ws, { type: 'left_room', roomId: packet.roomId });
            return;

        case 'chat_message': {
            if (m.roomId !== packet.roomId) {
                sendError(ws, 'not_joined', 'Open the circle before sending messages.');
                return;
            }
            try {
                // Persists, then the 'message_created' event broadcasts it to the room (sender included).
                await satsangService.sendMessage(packet.roomId, { text: packet.text, clientId: packet.clientId }, m.user);
            } catch (err) {
                const status = err.statusCode || 500;
                const code = { 400: 'invalid_message', 403: 'forbidden', 404: 'not_found' }[status] || 'server_error';
                sendError(ws, code, status >= 500 ? 'Message could not be sent. Try again.' : err.message);
                if (packet.clientId) send(ws, { type: 'message_failed', roomId: packet.roomId, clientId: packet.clientId });
            }
            return;
        }

        case 'typing':
            if (!m.roomId || !m.isMember) return;
            broadcast(m.roomId, { type: 'typing', roomId: m.roomId, user: { id: m.user.id, name: m.user.name }, isTyping: packet.isTyping }, ws);
            return;

        default:
    }
}

function onConnection(ws, user, exp) {
    const now = Date.now();
    const m = {
        user,
        roomId: null,
        isMember: false,
        bucket: { tokens: WS_LIMITS.burst, last: now },
        minute: { start: now, count: 0 },
        strikes: 0,
        isAlive: true,
        closing: false,
        expiryTimer: null,
    };
    meta.set(ws, m);

    if (exp) {
        const ms = exp * 1000 - now;
        m.expiryTimer = setTimeout(() => ws.close(WS_CLOSE.TOKEN_EXPIRED, 'Session expired'), Math.max(0, Math.min(ms, 2 ** 31 - 1)));
        m.expiryTimer.unref?.();
    }

    ws.on('pong', () => { m.isAlive = true; });

    ws.on('message', (data, isBinary) => {
        if (m.closing) return; // frames already in flight after we decided to close
        if (isBinary) {
            m.closing = true;
            ws.close(WS_CLOSE.UNSUPPORTED, 'Text frames only');
            return;
        }
        const verdict = takeToken(m);
        if (verdict === 'close') {
            m.closing = true;
            logger.warn({ userId: user.id }, 'WebSocket closed for exceeding the rate limit');
            ws.close(WS_CLOSE.RATE_LIMITED, 'Rate limit exceeded');
            return;
        }
        if (verdict === 'drop') {
            sendError(ws, 'rate_limited', 'You are sending too fast. Slow down.');
            return;
        }
        const result = validatePacket(data.toString());
        if (!result.ok) {
            sendError(ws, 'invalid_message', result.message);
            return;
        }
        handlePacket(ws, result.packet).catch((err) => {
            logger.warn({ err: err.message }, 'WebSocket packet handling failed');
            sendError(ws, 'server_error', 'Something went wrong. Try again.');
        });
    });

    ws.on('close', () => {
        clearTimeout(m.expiryTimer);
        leaveCurrentRoom(ws);
        meta.delete(ws);
    });
    ws.on('error', (err) => logger.warn({ err: err.message }, 'WebSocket error'));

    send(ws, { type: 'ready', user: { id: user.id, name: user.name } });
}

function subscribeToServiceEvents() {
    const on = (name, fn) => {
        satsangEvents.on(name, fn);
        eventHandlers.push([name, fn]);
    };
    on('message_created', ({ circleId, message }) => broadcast(circleId, { type: 'new_message', roomId: circleId, message }));
    on('post_created', ({ circleId, post }) => broadcast(circleId, { type: 'new_post', roomId: circleId, post }));
    on('reply_created', ({ circleId, postId, reply }) => broadcast(circleId, { type: 'new_reply', roomId: circleId, postId, reply }));
    on('membership_changed', ({ circleId, userId, joined, visibility, memberCount }) => {
        const set = rooms.get(circleId);
        if (set) {
            for (const client of [...set]) {
                const m = meta.get(client);
                if (!m || m.user.id !== userId) continue;
                m.isMember = joined;
                if (!joined && visibility === 'private') {
                    leaveCurrentRoom(client);
                    sendError(client, 'forbidden', 'You left this private circle.');
                }
            }
        }
        broadcast(circleId, { type: 'circle_update', roomId: circleId, memberCount });
    });
}

export const websocketService = {
    /** Attach to an HTTP server. Options (tests): { heartbeatMs }. */
    init(httpServer, options = {}) {
        if (wss) return wss;
        wss = new WebSocketServer({
            noServer: true,
            maxPayload: WS_LIMITS.maxPayload,
            perMessageDeflate: false,
            handleProtocols: (protocols) => (protocols.has(WS_PROTOCOL) ? WS_PROTOCOL : false),
        });

        upgradeHandler = (req, socket, head) => {
            let pathname = '';
            try {
                pathname = new URL(req.url, 'http://localhost').pathname;
            } catch { /* fall through */ }
            if (pathname !== WS_PATH) return rejectUpgrade(socket, 404, 'Not found');
            if (!isOriginAllowed(req.headers.origin)) {
                logger.warn({ origin: req.headers.origin }, 'WebSocket rejected: origin not allowed');
                return rejectUpgrade(socket, 403, 'Origin not allowed');
            }
            const token = tokenFromProtocols(req.headers['sec-websocket-protocol']);
            verifySessionToken(token).then((auth) => {
                if (!auth.ok) return rejectUpgrade(socket, 401, `Authentication failed: ${auth.reason}`);
                wss.handleUpgrade(req, socket, head, (ws) => onConnection(ws, auth.user, auth.exp));
            }).catch((err) => {
                logger.warn({ err: err.message }, 'WebSocket authentication error');
                rejectUpgrade(socket, 401, 'Authentication failed');
            });
        };
        httpServer.on('upgrade', upgradeHandler);
        attachedServer = httpServer;
        subscribeToServiceEvents();

        heartbeatTimer = setInterval(() => {
            for (const ws of wss.clients) {
                const m = meta.get(ws);
                if (!m || !m.isAlive) {
                    ws.terminate();
                    continue;
                }
                m.isAlive = false;
                try { ws.ping(); } catch { /* closed */ }
            }
        }, options.heartbeatMs || WS_LIMITS.heartbeatMs);
        heartbeatTimer.unref?.();

        logger.info(`Satsang WebSocket server mounted on ${WS_PATH}`);
        return wss;
    },

    /** Distinct signed-in people with a circle open. */
    onlineCount(circleId) {
        return presenceRegistry.count(Number(circleId));
    },

    broadcastGlobal(event) {
        if (!wss) return;
        const data = JSON.stringify(event);
        for (const client of wss.clients) {
            if (client.readyState === WebSocket.OPEN) client.send(data);
        }
    },

    /** Detach and close everything (tests and graceful shutdown). */
    async close() {
        if (!wss) return;
        clearInterval(heartbeatTimer);
        for (const [name, fn] of eventHandlers.splice(0)) satsangEvents.off(name, fn);
        if (attachedServer && upgradeHandler) attachedServer.off('upgrade', upgradeHandler);
        for (const ws of wss.clients) ws.terminate();
        await new Promise((resolve) => wss.close(() => resolve()));
        rooms.clear();
        meta.clear();
        presenceRegistry.reset();
        wss = null;
        attachedServer = null;
        upgradeHandler = null;
    },
};
