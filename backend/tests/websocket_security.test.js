/**
 * Satsang WebSocket security (Medium item 7) and real-time delivery, end to end over a real socket.
 */
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import WebSocket from 'ws';
import app from '../index.js';
import db from '../db.js';
import { authService } from '../services/authService.js';
import { usersRepo } from '../repositories/index.js';
import { satsangService } from '../services/satsangService.js';
import { SATSANG_COLLECTIONS } from '../repositories/satsangRepo.js';
import { websocketService, WS_PROTOCOL, WS_CLOSE, validatePacket, isOriginAllowed } from '../services/websocketService.js';

const ORIGIN = 'http://localhost:3000';
const secret = () => process.env.JWT_SECRET || 'your_jwt_secret_here';
const stamp = `${Date.now()}${Math.floor(Math.random() * 1e4)}`;

let server;
let wsUrl;
let baseUrl;
const users = {};
const circleIds = [];
const sockets = [];

async function register(label) {
    const { user, token } = await authService.registerUser({
        name: `WS ${label} ${stamp}`,
        email: `ws-${label}-${stamp}@example.test`,
        password: 'Test-password-123!',
    });
    return { id: Number(user.id), name: user.name, token };
}

/** Opens a socket. Resolves { ws, inbox } once 'ready' arrives, or { status } if the handshake is refused. */
function connect({ token, origin = ORIGIN, autoPong = true } = {}) {
    return new Promise((resolve, reject) => {
        const protocols = token ? [WS_PROTOCOL, token] : [WS_PROTOCOL];
        const ws = new WebSocket(wsUrl, protocols, { headers: origin ? { Origin: origin } : {}, autoPong });
        sockets.push(ws);
        const inbox = [];
        ws.on('message', (d) => inbox.push(JSON.parse(d.toString())));
        ws.once('unexpected-response', (_req, res) => {
            resolve({ status: res.statusCode });
            res.resume();
            ws.terminate();
        });
        ws.once('error', (err) => reject(err));
        const started = Date.now();
        const wait = () => {
            if (inbox.some((p) => p.type === 'ready')) return resolve({ ws, inbox });
            if (Date.now() - started > 3000) return reject(new Error('no ready packet'));
            setTimeout(wait, 10);
        };
        ws.once('open', wait);
    });
}

function waitFor(inbox, predicate, ms = 5000) {
    return new Promise((resolve, reject) => {
        const started = Date.now();
        const tick = () => {
            const hit = inbox.find(predicate);
            if (hit) return resolve(hit);
            if (Date.now() - started > ms) return reject(new Error(`timed out waiting for packet ${predicate.toString()}; got ${JSON.stringify(inbox.map((p) => p.type + (p.code ? ':' + p.code : '') + (p.online !== undefined ? ':' + p.online : '')))}`));
            setTimeout(tick, 10);
        };
        tick();
    });
}
const waitClose = (ws, ms = 3000) => new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('socket did not close')), ms);
    ws.once('close', (code, reason) => { clearTimeout(t); resolve({ code, reason: reason.toString() }); });
});
const sendJson = (ws, obj) => ws.send(JSON.stringify(obj));

describe('Satsang WebSocket security and real-time delivery', () => {
    before(async () => {
        server = http.createServer(app);
        await new Promise((r) => server.listen(0, '127.0.0.1', r));
        const { port } = server.address();
        wsUrl = `ws://127.0.0.1:${port}/ws`;
        baseUrl = `http://127.0.0.1:${port}`;
        websocketService.init(server, { heartbeatMs: 1000 });

        users.a = await register('a');
        users.b = await register('b');
        users.c = await register('c');

        const pub = await satsangService.createCircle({ name: `WS Public ${stamp}`, description: 'Public circle for socket tests.' }, users.a);
        const priv = await satsangService.createCircle({ name: `WS Private ${stamp}`, description: 'Private circle for socket tests.', visibility: 'private' }, users.a);
        circleIds.push(pub.id, priv.id);
        users.pub = pub.id;
        users.priv = priv.id;
        await satsangService.joinCircle(pub.id, users.b);
    });

    after(async () => {
        for (const ws of sockets) ws.terminate();
        await websocketService.close();
        await new Promise((r) => server.close(r));
        const ids = new Set(circleIds.map(String));
        for (const name of Object.values(SATSANG_COLLECTIONS)) {
            for (const row of await db.read(name)) {
                const cid = name === SATSANG_COLLECTIONS.circles ? row.id : row.circleId;
                if (ids.has(String(cid))) await db.delete(name, row.id);
            }
        }
        for (const key of ['a', 'b', 'c']) if (users[key]) await usersRepo.deleteById(users[key].id);
    });

    // --- Handshake ---------------------------------------------------------
    it('rejects a connection without a token (401)', async () => {
        assert.equal((await connect({})).status, 401);
    });

    it('rejects a forged, expired or 2FA-pending token (401)', async () => {
        const forged = jwt.sign({ id: users.a.id }, 'not-the-secret', { algorithm: 'HS256', expiresIn: '5m' });
        const expired = jwt.sign({ id: users.a.id, jti: crypto.randomUUID() }, secret(), { algorithm: 'HS256', expiresIn: -10 });
        const mfaTemp = jwt.sign({ id: users.a.id, mfaTemp: true, jti: crypto.randomUUID() }, secret(), { algorithm: 'HS256', expiresIn: '5m' });
        for (const token of [forged, expired, mfaTemp]) {
            assert.equal((await connect({ token })).status, 401);
        }
    });

    it('rejects an origin that is not on the allow-list (403)', async () => {
        assert.equal((await connect({ token: users.a.token, origin: 'https://evil.example' })).status, 403);
        assert.equal(isOriginAllowed('https://dharmasetu-prod-website.vercel.app'), true);
        assert.equal(isOriginAllowed('http://localhost:3000'), true);
    });

    it('accepts a valid session and names the user from the user record', async () => {
        const { inbox } = await connect({ token: users.a.token });
        const ready = inbox.find((p) => p.type === 'ready');
        assert.equal(ready.user.name, users.a.name);
    });

    // --- Frames ------------------------------------------------------------
    it('closes the socket on a frame over 16 KB (1009)', async () => {
        const { ws } = await connect({ token: users.a.token });
        const closed = waitClose(ws);
        ws.send(JSON.stringify({ type: 'chat_message', roomId: users.pub, text: 'x'.repeat(17 * 1024) }));
        assert.equal((await closed).code, 1009);
    });

    it('rejects malformed packets with a clear error', async () => {
        const { ws, inbox } = await connect({ token: users.a.token });
        ws.send('not json');
        await waitFor(inbox, (p) => p.type === 'error' && p.code === 'invalid_message');
        assert.equal(validatePacket('{"type":"chat_message","roomId":1,"text":""}').ok, false);
        assert.equal(validatePacket(JSON.stringify({ type: 'chat_message', roomId: 1, text: 'a'.repeat(2001) })).ok, false);
        assert.equal(validatePacket('{"type":"join_room","roomId":-4}').ok, false);
        assert.equal(validatePacket('{"type":"exec","roomId":1}').ok, false);
        assert.equal(validatePacket('{"type":"join_room","roomId":3}').ok, true);
    });

    it('closes the socket with 4029 when a client floods messages', async () => {
        const { ws, inbox } = await connect({ token: users.a.token });
        const closed = waitClose(ws);
        for (let i = 0; i < 40; i++) sendJson(ws, { type: 'ping' });
        const result = await closed;
        assert.equal(result.code, WS_CLOSE.RATE_LIMITED);
        assert.ok(inbox.some((p) => p.type === 'error' && p.code === 'rate_limited'));
    });

    it('drops connections that stop answering heartbeats', async () => {
        const { ws } = await connect({ token: users.a.token, autoPong: false });
        const closed = await waitClose(ws, 6000);
        assert.equal(closed.code, 1006);
    });

    it('closes the socket with 4001 when the session token expires', async () => {
        const shortLived = jwt.sign({ id: users.a.id, jti: crypto.randomUUID() }, secret(), { algorithm: 'HS256', expiresIn: 2 });
        const { ws } = await connect({ token: shortLived });
        const closed = await waitClose(ws, 6000);
        assert.equal(closed.code, WS_CLOSE.TOKEN_EXPIRED);
    });

    // --- Rooms -------------------------------------------------------------
    it('refuses rooms that do not exist and private rooms for non-members', async () => {
        const { ws, inbox } = await connect({ token: users.c.token });
        sendJson(ws, { type: 'join_room', roomId: 99999999 });
        await waitFor(inbox, (p) => p.type === 'error' && p.code === 'not_found');
        sendJson(ws, { type: 'join_room', roomId: users.priv });
        await waitFor(inbox, (p) => p.type === 'error' && p.code === 'forbidden');
        assert.ok(!inbox.some((p) => p.type === 'joined_room'));
    });

    it('broadcasts chat, posts, replies, typing and real presence to circle members', async () => {
        const a = await connect({ token: users.a.token });
        const b = await connect({ token: users.b.token });
        const c = await connect({ token: users.c.token }); // signed in, not a member: read-only
        for (const s of [a, b, c]) sendJson(s.ws, { type: 'join_room', roomId: users.pub });
        for (const s of [a, b, c]) await waitFor(s.inbox, (p) => p.type === 'joined_room');
        // Joins resolve in any order: the last joiner learns the count from joined_room, others from presence.
        await waitFor(a.inbox, (p) => (p.type === 'presence' || p.type === 'joined_room') && p.online === 3);

        // Typing reaches others, not the sender.
        sendJson(a.ws, { type: 'typing', isTyping: true });
        const typing = await waitFor(b.inbox, (p) => p.type === 'typing');
        assert.equal(typing.user.name, users.a.name);

        // Chat over the socket, HTML stripped, delivered to everyone in the room (sender included).
        sendJson(a.ws, { type: 'chat_message', roomId: users.pub, text: '<img src=x onerror=alert(1)>Namaste 🙏', clientId: 'cli-1' });
        const atB = await waitFor(b.inbox, (p) => p.type === 'new_message');
        assert.equal(atB.message.text, 'Namaste 🙏');
        assert.equal(atB.message.author.name, users.a.name);
        const atA = await waitFor(a.inbox, (p) => p.type === 'new_message');
        assert.equal(atA.message.clientId, 'cli-1');
        await waitFor(c.inbox, (p) => p.type === 'new_message');

        // A non-member may read but not send.
        sendJson(c.ws, { type: 'chat_message', roomId: users.pub, text: 'hello', clientId: 'cli-2' });
        await waitFor(c.inbox, (p) => p.type === 'error' && p.code === 'forbidden');
        await waitFor(c.inbox, (p) => p.type === 'message_failed' && p.clientId === 'cli-2');

        // Posts and replies created over REST arrive live.
        const postRes = await fetch(`${baseUrl}/api/chats/satsang/circles/${users.pub}/posts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${users.b.token}` },
            body: JSON.stringify({ text: 'Shall we read chapter 12 next?' }),
        });
        assert.equal(postRes.status, 201);
        const post = (await postRes.json()).data;
        const livePost = await waitFor(a.inbox, (p) => p.type === 'new_post');
        assert.equal(livePost.post.id, post.id);
        assert.equal(livePost.post.author.name, users.b.name);

        const replyRes = await fetch(`${baseUrl}/api/chats/satsang/circles/${users.pub}/posts/${post.id}/replies`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${users.a.token}` },
            body: JSON.stringify({ text: 'Yes, Bhakti Yoga.' }),
        });
        assert.equal(replyRes.status, 201);
        const liveReply = await waitFor(b.inbox, (p) => p.type === 'new_reply');
        assert.equal(liveReply.postId, post.id);

        // Leaving updates presence with real counts.
        c.ws.close();
        await waitFor(a.inbox, (p) => p.type === 'presence' && p.online === 2);
    });

    // --- REST guards ---------------------------------------------------------
    it('REST writes need a full session and are rate limited per user', async () => {
        const url = `${baseUrl}/api/chats/satsang/circles/${users.pub}/posts`;
        const post = (token) => fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
            body: JSON.stringify({ text: 'A question for the circle' }),
        });
        assert.equal((await post(null)).status, 401);
        const mfaTemp = jwt.sign({ id: users.c.id, mfaTemp: true, jti: crypto.randomUUID() }, secret(), { algorithm: 'HS256', expiresIn: '5m' });
        assert.equal((await post(mfaTemp)).status, 401);

        // Logged-out visitors can read public circles.
        const list = await fetch(`${baseUrl}/api/chats/satsang/circles/${users.pub}/posts`);
        assert.equal(list.status, 200);

        await satsangService.joinCircle(users.pub, users.c);
        const statuses = [];
        for (let i = 0; i < 11; i++) statuses.push((await post(users.c.token)).status);
        assert.deepEqual(statuses.slice(0, 10), Array(10).fill(201));
        assert.equal(statuses[10], 429);
    });
});
