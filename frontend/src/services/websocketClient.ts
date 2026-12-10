/**
 * Satsang live connection (WebSocket /ws).
 *
 * - Signed-in members only: the session token is sent in the Sec-WebSocket-Protocol header
 *   (`dharmasetu.v1, <token>`), never in the URL. The server checks it, the page origin and
 *   circle access before anything is delivered.
 * - One circle at a time: `subscribe(circleId, listener)` opens it and returns an unsubscribe.
 * - Reconnects with backoff. Close code 4001 (session expired) reconnects at once with the
 *   latest token; 4029 (rate limited) waits before reconnecting.
 * - Sending goes over REST (reliable status for optimistic UI); this socket receives events
 *   and carries the typing indicator.
 */
import type { SatsangMessage, SatsangPost, SatsangReply } from './apiService';

export type SatsangLiveEvent =
    | { type: 'ready'; user: { id: number; name: string } }
    | { type: 'joined_room'; roomId: number; isMember: boolean; online: number }
    | { type: 'presence'; roomId: number; online: number }
    | { type: 'new_message'; roomId: number; message: SatsangMessage }
    | { type: 'new_post'; roomId: number; post: SatsangPost }
    | { type: 'new_reply'; roomId: number; postId: string; reply: SatsangReply }
    | { type: 'circle_update'; roomId: number; memberCount: number }
    | { type: 'typing'; roomId: number; user: { id: number; name: string }; isTyping: boolean }
    | { type: 'error'; code: string; message: string }
    | { type: 'message_failed'; roomId: number; clientId: string };

export type SatsangConnectionStatus = 'idle' | 'connecting' | 'live' | 'reconnecting' | 'offline';

type Listener = (event: SatsangLiveEvent) => void;
type StatusListener = (status: SatsangConnectionStatus) => void;

const PROTOCOL = 'dharmasetu.v1';
const CLOSE_TOKEN_EXPIRED = 4001;
const CLOSE_RATE_LIMITED = 4029;
const MAX_ATTEMPTS = 8;

function socketUrl(): string {
    const configured = (import.meta.env.VITE_WS_URL as string | undefined)?.trim();
    if (configured) return configured;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    // Vite dev/preview servers: talk to the API server directly (its origin allow-list includes them).
    const isDev = ['3000', '5173', '4173'].includes(window.location.port);
    const host = isDev ? `${window.location.hostname}:5000` : window.location.host;
    return `${protocol}//${host}/ws`;
}

class SatsangSocket {
    private ws: WebSocket | null = null;
    private getToken: () => string | null | undefined = () => null;
    private roomId: number | null = null;
    private listeners = new Set<Listener>();
    private statusListeners = new Set<StatusListener>();
    private status: SatsangConnectionStatus = 'idle';
    private attempts = 0;
    private retryTimer: ReturnType<typeof setTimeout> | null = null;

    /** Where to read the current session token from (called on every (re)connect). */
    configure(getToken: () => string | null | undefined) {
        this.getToken = getToken;
    }

    /** Open a circle's live feed. Returns an unsubscribe function. */
    subscribe(roomId: number, listener: Listener): () => void {
        this.listeners.add(listener);
        if (this.roomId !== roomId) {
            if (this.roomId !== null) this.send({ type: 'leave_room', roomId: this.roomId });
            this.roomId = roomId;
            if (this.ws?.readyState === WebSocket.OPEN) this.send({ type: 'join_room', roomId });
        }
        this.connect();
        return () => {
            this.listeners.delete(listener);
            if (this.listeners.size === 0) {
                if (this.roomId !== null) this.send({ type: 'leave_room', roomId: this.roomId });
                this.roomId = null;
                this.disconnect();
            }
        };
    }

    onStatus(cb: StatusListener): () => void {
        this.statusListeners.add(cb);
        cb(this.status);
        return () => {
            this.statusListeners.delete(cb);
        };
    }

    sendTyping(isTyping: boolean) {
        if (this.roomId !== null) this.send({ type: 'typing', isTyping });
    }

    /** Re-join the current circle (e.g. after becoming a member, so typing is allowed). */
    rejoin() {
        if (this.roomId !== null) this.send({ type: 'join_room', roomId: this.roomId });
    }

    /** Try again now (e.g. after signing in again). */
    retry() {
        this.attempts = 0;
        this.connect();
    }

    private setStatus(next: SatsangConnectionStatus) {
        if (this.status === next) return;
        this.status = next;
        this.statusListeners.forEach((cb) => cb(next));
    }

    private connect() {
        if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) return;
        if (this.retryTimer) {
            clearTimeout(this.retryTimer);
            this.retryTimer = null;
        }
        const token = this.getToken();
        if (!token) {
            this.setStatus('offline');
            return;
        }
        this.setStatus(this.attempts === 0 ? 'connecting' : 'reconnecting');
        let ws: WebSocket;
        try {
            ws = new WebSocket(socketUrl(), [PROTOCOL, token]);
        } catch {
            this.scheduleReconnect();
            return;
        }
        this.ws = ws;

        ws.onopen = () => {
            this.attempts = 0;
            this.setStatus('live');
            if (this.roomId !== null) this.send({ type: 'join_room', roomId: this.roomId });
        };
        ws.onmessage = (e) => {
            let packet: SatsangLiveEvent;
            try {
                packet = JSON.parse(String(e.data));
            } catch {
                return;
            }
            this.listeners.forEach((cb) => cb(packet));
        };
        ws.onclose = (e) => {
            if (this.ws !== ws) return;
            this.ws = null;
            if (this.listeners.size === 0) {
                this.setStatus('idle');
                return;
            }
            if (e.code === CLOSE_TOKEN_EXPIRED) {
                this.attempts = 0;
                this.connect();
                return;
            }
            this.scheduleReconnect(e.code === CLOSE_RATE_LIMITED ? 10_000 : undefined);
        };
        ws.onerror = () => {
            /* onclose follows and handles reconnection */
        };
    }

    private scheduleReconnect(delayMs?: number) {
        if (this.retryTimer || this.listeners.size === 0) return;
        if (this.attempts >= MAX_ATTEMPTS) {
            this.setStatus('offline');
            return;
        }
        const delay = delayMs ?? Math.min(1000 * 1.7 ** this.attempts, 15_000);
        this.attempts += 1;
        this.setStatus('reconnecting');
        this.retryTimer = setTimeout(() => {
            this.retryTimer = null;
            this.connect();
        }, delay);
    }

    private send(data: Record<string, unknown>) {
        if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(data));
    }

    private disconnect() {
        if (this.retryTimer) {
            clearTimeout(this.retryTimer);
            this.retryTimer = null;
        }
        const ws = this.ws;
        this.ws = null;
        if (ws) {
            ws.onclose = null;
            ws.close(1000, 'Closed by client');
        }
        this.attempts = 0;
        this.setStatus('idle');
    }
}

export const satsangSocket = new SatsangSocket();
