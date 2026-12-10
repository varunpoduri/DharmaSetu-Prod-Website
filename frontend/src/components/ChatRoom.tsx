/**
 * Satsang Community — one circle (R8): discussions with one level of replies, and a live chat.
 *
 * Everything shown is real: posts, replies and messages written by members, member counts from
 * the server and "here now" counts from the live connection. Public circles can be read while
 * signed out; posting, replying and chatting need membership. Chat sends optimistically and
 * offers Retry if delivery fails.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { I18nContent } from '../types';
import {
    getSatsangCircle,
    getSatsangPosts,
    getSatsangMessages,
    createSatsangPost,
    replyToSatsangPost,
    sendSatsangMessage,
    joinSatsangCircle,
    leaveSatsangCircle,
    type SatsangCircle,
    type SatsangMessage,
    type SatsangPost,
    type SatsangReply,
} from '../services/apiService';
import { ApiError } from '../services/httpClient';
import { satsangSocket, type SatsangConnectionStatus, type SatsangLiveEvent } from '../services/websocketClient';
import { useAuth } from '../contexts/AuthContext';
import { useModal } from '../contexts/ModalContext';
import { useToast } from '../contexts/ToastContext';
import { navigate, routeToPath } from '../routes';
import { Badge, SacredIcon } from './sacred';
import { AssemblyRing, CARD, Composer, EYEBROW, Monogram, ReportAction, StateNote, Timestamp, fullTime, plural } from './satsang/SatsangParts';

interface ChatRoomProps {
    roomId: number;
    t: I18nContent;
}

type ChatItem = SatsangMessage & { status?: 'sending' | 'failed'; error?: string };
type LoadState = 'loading' | 'ready' | 'notfound' | 'error';

const errorText = (err: unknown, fallback: string) => (err instanceof Error && err.message ? err.message : fallback);
const newClientId = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;

function mergeMessage(list: ChatItem[], incoming: SatsangMessage): ChatItem[] {
    if (list.some((m) => m.id === incoming.id && !m.status)) {
        return incoming.clientId ? list.filter((m) => !(m.status && m.clientId === incoming.clientId)) : list;
    }
    if (incoming.clientId) {
        const i = list.findIndex((m) => m.status && m.clientId === incoming.clientId);
        if (i >= 0) {
            const next = list.slice();
            next[i] = incoming;
            return next;
        }
    }
    return [...list, incoming];
}

const typingText = (names: string[]) => {
    if (names.length === 0) return '';
    if (names.length === 1) return `${names[0]} is typing…`;
    if (names.length === 2) return `${names[0]} and ${names[1]} are typing…`;
    return 'Several people are typing…';
};

const STATUS_LABEL: Record<SatsangConnectionStatus, string> = {
    idle: 'Connecting…',
    connecting: 'Connecting…',
    live: 'Live',
    reconnecting: 'Reconnecting…',
    offline: 'Live updates paused',
};

/* ------------------------------------------------------------------ */
/* Discussion: one post with its replies                               */
/* ------------------------------------------------------------------ */

const ReplyItem: React.FC<{ reply: SatsangReply; meId?: number; token?: string; onNeedSignIn: () => void }> = ({ reply, meId, token, onNeedSignIn }) => (
    <li className="flex gap-3 py-3">
        <Monogram name={reply.author.name} size="sm" />
        <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-sm font-semibold text-ds-text">{reply.author.name}</span>
                <Timestamp iso={reply.createdAt} />
            </p>
            <p className="mt-0.5 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-ds-text">{reply.text}</p>
            {reply.author.id !== meId ? (
                <div className="mt-1"><ReportAction targetType="reply" targetId={reply.id} token={token} onNeedSignIn={onNeedSignIn} /></div>
            ) : null}
        </div>
    </li>
);

const PostItem: React.FC<{
    post: SatsangPost;
    meId?: number;
    token?: string;
    canTakePart: boolean;
    onReply: (post: SatsangPost, text: string) => Promise<boolean>;
    onNeedSignIn: () => void;
}> = ({ post, meId, token, canTakePart, onReply, onNeedSignIn }) => {
    const [replying, setReplying] = useState(false);
    const [busy, setBusy] = useState(false);
    const headingId = `post-${post.id}-by`;
    return (
        <li>
            <article aria-labelledby={headingId} className={`${CARD} p-5 sm:p-6`}>
                <header className="flex items-center gap-3">
                    <Monogram name={post.author.name} />
                    <div className="min-w-0">
                        <p id={headingId} className="truncate text-sm font-semibold text-ds-text">{post.author.name}</p>
                        <Timestamp iso={post.createdAt} />
                    </div>
                </header>
                <p className="mt-3 whitespace-pre-wrap break-words text-base leading-relaxed text-ds-text">{post.text}</p>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-ds-border pt-3">
                    <span className="text-sm text-ds-text-muted">{plural(post.replies.length, 'reply', 'replies')}</span>
                    {canTakePart && !replying ? (
                        <button type="button" className="btn-tertiary btn-sm" onClick={() => setReplying(true)}>Reply</button>
                    ) : null}
                    {post.author.id !== meId ? <ReportAction targetType="post" targetId={post.id} token={token} onNeedSignIn={onNeedSignIn} /> : null}
                </div>

                {post.replies.length > 0 ? (
                    <ul className="mt-2 divide-y divide-ds-border border-l-2 border-ds-gold/50 pl-4" aria-label={`Replies to ${post.author.name}`}>
                        {post.replies.map((r) => <ReplyItem key={r.id} reply={r} meId={meId} token={token} onNeedSignIn={onNeedSignIn} />)}
                    </ul>
                ) : null}

                {replying ? (
                    <div className="mt-3 border-l-2 border-ds-gold/50 pl-4">
                        <Composer
                            label={`Reply to ${post.author.name}`}
                            submitLabel="Reply"
                            rows={2}
                            autoFocus
                            busy={busy}
                            onCancel={() => setReplying(false)}
                            onSubmit={async (text) => {
                                setBusy(true);
                                const ok = await onReply(post, text);
                                setBusy(false);
                                if (ok) setReplying(false);
                                return ok;
                            }}
                        />
                    </div>
                ) : null}
            </article>
        </li>
    );
};

/* ------------------------------------------------------------------ */
/* Live chat panel                                                     */
/* ------------------------------------------------------------------ */

const ChatMessageRow: React.FC<{
    item: ChatItem;
    mine: boolean;
    token?: string;
    onRetry: (item: ChatItem) => void;
    onDiscard: (item: ChatItem) => void;
    onNeedSignIn: () => void;
}> = ({ item, mine, token, onRetry, onDiscard, onNeedSignIn }) => (
    <li className={`flex gap-2.5 rounded-xl px-2 py-2 ${mine ? 'bg-ds-ivory' : ''} ${item.status === 'sending' ? 'opacity-70' : ''}`}>
        <Monogram name={item.author.name} size="sm" />
        <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-sm font-semibold text-ds-text">{mine ? 'You' : item.author.name}</span>
                {item.status === 'sending' ? <span className="text-xs text-ds-text-muted">Sending…</span> : <Timestamp iso={item.createdAt} />}
            </p>
            <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-ds-text">{item.text}</p>
            {item.status === 'failed' ? (
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ds-error">
                    <span>{item.error || 'Not sent.'}</span>
                    <button type="button" className="font-semibold underline underline-offset-2" onClick={() => onRetry(item)}>Retry</button>
                    <button type="button" className="font-semibold underline underline-offset-2" onClick={() => onDiscard(item)}>Discard</button>
                </p>
            ) : null}
            {!mine && !item.status ? <ReportAction targetType="message" targetId={item.id} token={token} onNeedSignIn={onNeedSignIn} className="mt-0.5" /> : null}
        </div>
    </li>
);

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export const ChatRoom: React.FC<ChatRoomProps> = ({ roomId }) => {
    const { currentUser } = useAuth();
    const { openModal } = useModal();
    const { addToast } = useToast();
    const token = currentUser?.token;
    const meId = currentUser?.id;
    const tokenRef = useRef(token);
    tokenRef.current = token;

    const [circle, setCircle] = useState<SatsangCircle | null>(null);
    const [loadState, setLoadState] = useState<LoadState>('loading');
    const [loadError, setLoadError] = useState('');
    const [posts, setPosts] = useState<SatsangPost[]>([]);
    const [postsCursor, setPostsCursor] = useState<string | null>(null);
    const [loadingOlderPosts, setLoadingOlderPosts] = useState(false);
    const [posting, setPosting] = useState(false);
    const [messages, setMessages] = useState<ChatItem[]>([]);
    const [messagesCursor, setMessagesCursor] = useState<string | null>(null);
    const [loadingOlderMessages, setLoadingOlderMessages] = useState(false);
    const [online, setOnline] = useState<number | null>(null);
    const [typing, setTyping] = useState<Record<number, { name: string; until: number }>>({});
    const [connection, setConnection] = useState<SatsangConnectionStatus>('idle');
    const [membershipBusy, setMembershipBusy] = useState(false);
    const [copied, setCopied] = useState(false);

    const chatListRef = useRef<HTMLOListElement>(null);
    const loadSeq = useRef(0);
    const stickToBottom = useRef(true);
    const lastTypingSent = useRef(0);
    const typingStopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const isMember = Boolean(circle?.isMember);
    const canTakePart = Boolean(token && isMember);
    const signIn = useCallback(() => openModal('login'), [openModal]);

    /* --- Initial load --- */
    const load = useCallback(async () => {
        const seq = ++loadSeq.current;
        setLoadState('loading');
        try {
            const [c, p, m] = await Promise.all([
                getSatsangCircle(roomId, token),
                getSatsangPosts(roomId, null, token),
                getSatsangMessages(roomId, null, token),
            ]);
            // Ignore an older load that finishes late (it would overwrite live updates).
            if (seq !== loadSeq.current) return;
            setCircle(c);
            setPosts(p.items);
            setPostsCursor(p.nextCursor);
            setMessages(m.items);
            setMessagesCursor(m.nextCursor);
            setOnline(c.onlineCount);
            stickToBottom.current = true;
            setLoadState('ready');
        } catch (err) {
            if (seq !== loadSeq.current) return;
            if (err instanceof ApiError && err.status === 404) {
                setLoadState('notfound');
            } else {
                setLoadError(errorText(err, 'This circle could not be loaded.'));
                setLoadState('error');
            }
        }
    }, [roomId, token]);

    useEffect(() => {
        void load();
    }, [load]);

    useEffect(() => {
        if (circle) document.title = `${circle.name} — Satsang | Dharma Setu`;
    }, [circle]);

    /* --- Live connection (signed-in only) --- */
    const handleEvent = useCallback((event: SatsangLiveEvent) => {
        if ('roomId' in event && event.roomId !== roomId) return;
        switch (event.type) {
            case 'joined_room':
            case 'presence':
                setOnline(event.online);
                break;
            case 'new_message':
                setMessages((list) => mergeMessage(list, event.message));
                setTyping((t) => {
                    if (!t[event.message.author.id]) return t;
                    const next = { ...t };
                    delete next[event.message.author.id];
                    return next;
                });
                break;
            case 'new_post':
                setPosts((list) => (list.some((p) => p.id === event.post.id) ? list : [event.post, ...list]));
                setCircle((c) => (c ? { ...c, postCount: c.postCount + 1 } : c));
                break;
            case 'new_reply':
                setPosts((list) => list.map((p) => (p.id !== event.postId || p.replies.some((r) => r.id === event.reply.id)
                    ? p
                    : { ...p, replies: [...p.replies, event.reply], replyCount: p.replyCount + 1 })));
                break;
            case 'circle_update':
                setCircle((c) => (c ? { ...c, memberCount: event.memberCount } : c));
                break;
            case 'typing':
                if (event.user.id === meId) break;
                setTyping((t) => {
                    const next = { ...t };
                    if (event.isTyping) next[event.user.id] = { name: event.user.name, until: Date.now() + 5000 };
                    else delete next[event.user.id];
                    return next;
                });
                break;
            default:
        }
    }, [roomId, meId]);

    useEffect(() => {
        if (!token || loadState !== 'ready') return;
        satsangSocket.configure(() => tokenRef.current);
        const offStatus = satsangSocket.onStatus(setConnection);
        const unsubscribe = satsangSocket.subscribe(roomId, handleEvent);
        return () => {
            unsubscribe();
            offStatus();
        };
    }, [token, roomId, loadState, handleEvent]);

    // Expire stale typing indicators.
    useEffect(() => {
        if (Object.keys(typing).length === 0) return;
        const timer = setInterval(() => {
            const now = Date.now();
            setTyping((t) => {
                const live = Object.entries(t).filter(([, v]) => v.until > now);
                return live.length === Object.keys(t).length ? t : Object.fromEntries(live);
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [typing]);

    // Keep the chat scrolled to the newest message unless the reader scrolled up.
    useEffect(() => {
        const el = chatListRef.current;
        if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
    }, [messages]);

    const typingNames = useMemo(() => Object.values(typing).map((v) => v.name), [typing]);

    /* --- Actions --- */
    const notifyTyping = useCallback(() => {
        if (!canTakePart) return;
        const now = Date.now();
        if (now - lastTypingSent.current > 3000) {
            lastTypingSent.current = now;
            satsangSocket.sendTyping(true);
        }
        if (typingStopTimer.current) clearTimeout(typingStopTimer.current);
        typingStopTimer.current = setTimeout(() => {
            lastTypingSent.current = 0;
            satsangSocket.sendTyping(false);
        }, 4000);
    }, [canTakePart]);

    const deliver = useCallback(async (item: ChatItem) => {
        if (!token) return;
        try {
            const saved = await sendSatsangMessage(roomId, item.text, item.clientId || item.id, token);
            setMessages((list) => mergeMessage(list, { ...saved, clientId: saved.clientId || item.clientId }));
        } catch (err) {
            setMessages((list) => list.map((m) => (m.clientId === item.clientId && m.status
                ? { ...m, status: 'failed', error: errorText(err, 'Not sent.') }
                : m)));
        }
    }, [roomId, token]);

    const sendChat = useCallback(async (text: string) => {
        if (!token || !currentUser) {
            signIn();
            return false;
        }
        const clientId = newClientId();
        const pending: ChatItem = {
            id: clientId,
            clientId,
            circleId: roomId,
            text,
            createdAt: new Date().toISOString(),
            author: { id: currentUser.id, name: currentUser.name },
            status: 'sending',
        };
        stickToBottom.current = true;
        setMessages((list) => [...list, pending]);
        if (typingStopTimer.current) clearTimeout(typingStopTimer.current);
        lastTypingSent.current = 0;
        satsangSocket.sendTyping(false);
        void deliver(pending);
        return true;
    }, [token, currentUser, roomId, deliver, signIn]);

    const retryChat = (item: ChatItem) => {
        setMessages((list) => list.map((m) => (m.clientId === item.clientId ? { ...m, status: 'sending', error: undefined } : m)));
        void deliver(item);
    };
    const discardChat = (item: ChatItem) => setMessages((list) => list.filter((m) => m.clientId !== item.clientId || !m.status));

    const submitPost = async (text: string) => {
        if (!token) {
            signIn();
            return false;
        }
        setPosting(true);
        try {
            const post = await createSatsangPost(roomId, text, token);
            setPosts((list) => (list.some((p) => p.id === post.id) ? list : [post, ...list]));
            setCircle((c) => (c ? { ...c, postCount: c.postCount + 1 } : c));
            addToast('Posted', 'success');
            return true;
        } catch (err) {
            addToast(errorText(err, 'Your post was not saved. Try again.'), 'error');
            return false;
        } finally {
            setPosting(false);
        }
    };

    const submitReply = async (post: SatsangPost, text: string) => {
        if (!token) {
            signIn();
            return false;
        }
        try {
            const reply = await replyToSatsangPost(roomId, post.id, text, token);
            setPosts((list) => list.map((p) => (p.id !== post.id || p.replies.some((r) => r.id === reply.id)
                ? p
                : { ...p, replies: [...p.replies, reply], replyCount: p.replyCount + 1 })));
            return true;
        } catch (err) {
            addToast(errorText(err, 'Your reply was not saved. Try again.'), 'error');
            return false;
        }
    };

    const loadOlderPosts = async () => {
        if (!postsCursor) return;
        setLoadingOlderPosts(true);
        try {
            const page = await getSatsangPosts(roomId, postsCursor, token);
            setPosts((list) => [...list, ...page.items.filter((p) => !list.some((x) => x.id === p.id))]);
            setPostsCursor(page.nextCursor);
        } catch (err) {
            addToast(errorText(err, 'Older discussions could not be loaded.'), 'error');
        } finally {
            setLoadingOlderPosts(false);
        }
    };

    const loadOlderMessages = async () => {
        if (!messagesCursor) return;
        const el = chatListRef.current;
        const fromBottom = el ? el.scrollHeight - el.scrollTop : 0;
        setLoadingOlderMessages(true);
        try {
            const page = await getSatsangMessages(roomId, messagesCursor, token);
            stickToBottom.current = false;
            setMessages((list) => [...page.items.filter((m) => !list.some((x) => x.id === m.id)), ...list]);
            setMessagesCursor(page.nextCursor);
            requestAnimationFrame(() => {
                if (el) el.scrollTop = el.scrollHeight - fromBottom;
            });
        } catch (err) {
            addToast(errorText(err, 'Earlier messages could not be loaded.'), 'error');
        } finally {
            setLoadingOlderMessages(false);
        }
    };

    const join = async () => {
        if (!token) return signIn();
        setMembershipBusy(true);
        try {
            const updated = await joinSatsangCircle(roomId, token);
            setCircle((c) => ({ ...(c as SatsangCircle), ...updated }));
            satsangSocket.rejoin();
            addToast('You joined the circle', 'success');
        } catch (err) {
            addToast(errorText(err, 'Could not join the circle. Try again.'), 'error');
        } finally {
            setMembershipBusy(false);
        }
    };

    const leave = async () => {
        if (!token || !circle) return;
        setMembershipBusy(true);
        try {
            const updated = await leaveSatsangCircle(roomId, token);
            addToast('You left the circle', 'success');
            if (circle.visibility === 'private') {
                navigate('satsang');
                return;
            }
            setCircle((c) => (c ? { ...c, ...updated, isMember: false, role: null } : c));
        } catch (err) {
            addToast(errorText(err, 'Could not leave the circle. Try again.'), 'error');
        } finally {
            setMembershipBusy(false);
        }
    };

    const copyCode = async () => {
        if (!circle?.inviteCode) return;
        try {
            await navigator.clipboard.writeText(circle.inviteCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        } catch {
            addToast('Copy did not work. Select the code and copy it.', 'error');
        }
    };

    const backLink = (
        <a
            href={routeToPath('satsang')}
            onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.button !== 0) return;
                e.preventDefault();
                navigate('satsang');
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-ds-maroon no-underline hover:underline"
        >
            <span aria-hidden="true">←</span> All circles
        </a>
    );

    /* --- Page states --- */
    const shell = (children: React.ReactNode) => (
        <div className="min-h-full bg-ds-parchment px-4 pb-32 pt-6 text-ds-text md:px-8 md:pb-12 md:pt-8">
            <div className="mx-auto max-w-6xl">{children}</div>
        </div>
    );

    if (loadState === 'loading') {
        return shell(
            <>
                {backLink}
                <div className={`${CARD} mt-4`} role="status">
                    <StateNote title="Opening the circle…" icon="sangha" />
                </div>
            </>,
        );
    }
    if (loadState === 'notfound') {
        return shell(
            <>
                {backLink}
                <div className={`${CARD} mt-4`}>
                    <StateNote
                        icon="shanti"
                        title="This circle is not available"
                        body="It may be private, or it no longer exists. If someone invited you, use their invite code on the circles page."
                        action={<button type="button" className="btn-primary" onClick={() => navigate('satsang')}>See all circles</button>}
                    />
                </div>
            </>,
        );
    }
    if (loadState === 'error' || !circle) {
        return shell(
            <>
                {backLink}
                <div className={`${CARD} mt-4`}>
                    <StateNote
                        tone="error"
                        icon="shanti"
                        title="This circle could not be loaded"
                        body={<>{loadError} Check your connection and try again.</>}
                        action={<button type="button" className="btn-secondary" onClick={() => void load()}>Try again</button>}
                    />
                </div>
            </>,
        );
    }

    const participationNote = !token ? (
        <StateNote
            compact
            icon="pranam"
            title="Sign in to take part"
            body="You are reading as a guest."
            action={<button type="button" className="btn-primary btn-sm" onClick={signIn}>Sign in</button>}
        />
    ) : !isMember ? (
        <StateNote
            compact
            icon="sangha"
            title="Join this circle to post and chat"
            action={<button type="button" className="btn-primary btn-sm" onClick={join} disabled={membershipBusy}>{membershipBusy ? 'Joining…' : 'Join circle'}</button>}
        />
    ) : null;

    return shell(
        <>
            {backLink}

            {/* Circle header */}
            <header className="mt-2 grid gap-5 border-b border-ds-border pb-7 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center">
                <div className="hidden md:block"><AssemblyRing members={circle.memberCount} online={online ?? 0} size={96} /></div>
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <p className={EYEBROW}>{circle.visibility === 'private' ? 'Private circle' : 'Public circle'}</p>
                        {circle.isMember ? <Badge tone="darkpink">{circle.role === 'owner' ? 'You started this' : 'Member'}</Badge> : null}
                    </div>
                    <h1 className="mt-1 break-words [overflow-wrap:anywhere] font-cormorant text-4xl font-semibold leading-[1.08] text-ds-text md:text-5xl">{circle.name}</h1>
                    <p className="mt-2 max-w-3xl text-base leading-relaxed text-ds-text-muted">{circle.description}</p>
                    <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ds-text-muted">
                        <span className="font-semibold text-ds-text">{plural(circle.memberCount, 'member')}</span>
                        {online !== null && online > 0 ? (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-ds-gold-ink">
                                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ds-gold ring-1 ring-ds-gold-ink" />
                                {online} here now
                            </span>
                        ) : null}
                        {circle.createdBy ? (
                            <span>Started by {circle.createdBy.name} on <time dateTime={circle.createdAt} title={fullTime(circle.createdAt)}>{new Date(circle.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</time></span>
                        ) : null}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2 md:flex-col md:items-end">
                    {!token ? (
                        <button type="button" className="btn-primary" onClick={signIn}>Sign in to join</button>
                    ) : !circle.isMember ? (
                        <button type="button" className="btn-primary" onClick={join} disabled={membershipBusy}>{membershipBusy ? 'Joining…' : 'Join circle'}</button>
                    ) : circle.role !== 'owner' ? (
                        <button type="button" className="btn-tertiary" onClick={leave} disabled={membershipBusy}>{membershipBusy ? 'Leaving…' : 'Leave circle'}</button>
                    ) : null}
                    <a href="#chat" className="btn-secondary btn-sm lg:hidden">Go to live chat</a>
                </div>
            </header>

            {circle.isMember && circle.visibility === 'private' && circle.inviteCode ? (
                <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-ds-gold/60 bg-ds-ivory p-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-ds-text-muted">
                        <span className="font-semibold text-ds-text">Invite code: </span>
                        <code className="rounded-md bg-white px-2 py-1 font-mono text-base tracking-wider text-ds-maroon">{circle.inviteCode}</code>
                        <span className="mt-1 block">Share it only with people you want in this circle.</span>
                    </p>
                    <button type="button" className="btn-secondary btn-sm self-start sm:self-auto" onClick={copyCode}>{copied ? 'Copied' : 'Copy code'}</button>
                    <span className="sr-only" aria-live="polite">{copied ? 'Invite code copied' : ''}</span>
                </div>
            ) : null}

            <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
                {/* Discussions */}
                <section id="discussion" aria-labelledby="discussion-heading" className="scroll-mt-28">
                    <div className="mb-4 flex items-baseline justify-between gap-3">
                        <h2 id="discussion-heading" className="font-cormorant text-3xl font-semibold text-ds-text">Discussions</h2>
                        <span className="text-sm text-ds-text-muted">{plural(circle.postCount, 'discussion')}</span>
                    </div>

                    <div className={`${CARD} mb-6 p-5 sm:p-6`}>
                        {canTakePart ? (
                            <Composer label="Start a discussion" placeholder="Ask a question or share a reflection with the circle" submitLabel="Post" busy={posting} onSubmit={submitPost} />
                        ) : participationNote}
                    </div>

                    {posts.length === 0 ? (
                        <div className={CARD}>
                            <StateNote
                                title="No conversations yet — start the first one"
                                body={canTakePart ? 'Ask a question or share what you are reading. Others can reply below it.' : 'When members post, their discussions appear here.'}
                            />
                        </div>
                    ) : (
                        <ol className="flex flex-col gap-5" aria-label="Discussions, newest first">
                            {posts.map((post) => (
                                <PostItem key={post.id} post={post} meId={meId} token={token} canTakePart={canTakePart} onReply={submitReply} onNeedSignIn={signIn} />
                            ))}
                        </ol>
                    )}
                    {postsCursor ? (
                        <div className="mt-5 flex justify-center">
                            <button type="button" className="btn-secondary" onClick={loadOlderPosts} disabled={loadingOlderPosts}>
                                {loadingOlderPosts ? 'Loading…' : 'Show older discussions'}
                            </button>
                        </div>
                    ) : null}
                </section>

                {/* Live chat */}
                <section id="chat" aria-labelledby="chat-heading" className={`${CARD} flex h-[34rem] scroll-mt-28 flex-col overflow-hidden lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)] lg:max-h-[46rem]`}>
                    <div className="flex items-center justify-between gap-3 border-b border-ds-border bg-ds-ivory px-4 py-3">
                        <div>
                            <h2 id="chat-heading" className="font-cormorant text-2xl font-semibold leading-tight text-ds-text">Live chat</h2>
                            <p className="text-xs text-ds-text-muted">
                                {online !== null && online > 0 ? `${online} here now` : 'Messages are kept for the circle'}
                            </p>
                        </div>
                        {token ? (
                            <div className="flex items-center gap-2 text-xs font-semibold" aria-live="polite">
                                <span aria-hidden="true" className={`h-2 w-2 rounded-full ${connection === 'live' ? 'bg-ds-gold ring-1 ring-ds-gold-ink' : connection === 'offline' ? 'bg-ds-error' : 'bg-ds-border'}`} />
                                <span className={connection === 'offline' ? 'text-ds-error' : 'text-ds-text-muted'}>{STATUS_LABEL[connection]}</span>
                                {connection === 'offline' ? (
                                    <button type="button" className="underline underline-offset-2 text-ds-maroon" onClick={() => satsangSocket.retry()}>Retry</button>
                                ) : null}
                            </div>
                        ) : null}
                    </div>

                    <ol
                        ref={chatListRef}
                        role="log"
                        aria-live="polite"
                        aria-relevant="additions"
                        aria-label="Chat messages"
                        tabIndex={0}
                        onScroll={(e) => {
                            const el = e.currentTarget;
                            stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
                        }}
                        className="flex flex-1 flex-col overflow-y-auto px-2 py-2 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ds-maroon"
                    >
                        {/* Pushes a short conversation to the bottom, next to the message box. */}
                        <li aria-hidden="true" className="mt-auto" />
                        {messagesCursor ? (
                            <li className="flex justify-center py-2">
                                <button type="button" className="btn-tertiary btn-sm" onClick={loadOlderMessages} disabled={loadingOlderMessages}>
                                    {loadingOlderMessages ? 'Loading…' : 'Show earlier messages'}
                                </button>
                            </li>
                        ) : null}
                        {messages.length === 0 ? (
                            <li>
                                <StateNote compact icon="nada" title="The chat is quiet" body={canTakePart ? 'Say hello to the circle.' : 'Messages from members appear here.'} />
                            </li>
                        ) : messages.map((m) => (
                            <ChatMessageRow
                                key={m.clientId && m.status ? m.clientId : m.id}
                                item={m}
                                mine={m.author.id === meId}
                                token={token}
                                onRetry={retryChat}
                                onDiscard={discardChat}
                                onNeedSignIn={signIn}
                            />
                        ))}
                    </ol>

                    <p className="min-h-[1.5rem] px-4 text-xs italic text-ds-text-muted">{typingText(typingNames)}</p>

                    <div className="border-t border-ds-border bg-white p-3">
                        {canTakePart ? (
                            <ChatComposer onSend={sendChat} onTyping={notifyTyping} />
                        ) : participationNote}
                    </div>
                </section>
            </div>
        </>,
    );
};

/** Single-line-first chat box: Enter sends, Shift+Enter adds a line. */
const ChatComposer: React.FC<{ onSend: (text: string) => Promise<boolean>; onTyping: () => void }> = ({ onSend, onTyping }) => {
    const [text, setText] = useState('');
    const over = text.length > 2000;
    const send = async () => {
        const value = text.trim();
        if (!value || over) return;
        if (await onSend(value)) setText('');
    };
    return (
        <form
            className="flex items-end gap-2"
            onSubmit={(e) => {
                e.preventDefault();
                void send();
            }}
        >
            <label htmlFor="satsang-chat-input" className="sr-only">Message the circle</label>
            <textarea
                id="satsang-chat-input"
                rows={1}
                value={text}
                maxLength={2200}
                placeholder="Message the circle"
                aria-describedby="satsang-chat-hint"
                onChange={(e) => {
                    setText(e.target.value);
                    onTyping();
                }}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        void send();
                    }
                }}
                className="ds-input max-h-32 min-h-[44px] flex-1 resize-none leading-relaxed"
            />
            <button type="submit" className="btn-primary shrink-0" disabled={!text.trim() || over}>
                <SacredIcon name="pushpa" size={18} />
                <span>Send</span>
            </button>
            <span id="satsang-chat-hint" className="sr-only">Enter sends. Shift and Enter adds a new line.{over ? ' The message is over 2,000 characters.' : ''}</span>
        </form>
    );
};

export default ChatRoom;
