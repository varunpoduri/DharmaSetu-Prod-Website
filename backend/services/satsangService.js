/**
 * Satsang Community: circles (public or private), memberships, posts with one level of
 * replies, live chat and member reports. No seeded content: every record is written by a member.
 *
 * Access rules
 *   - Public circle: anyone may read; signed-in members may post, reply and chat.
 *   - Private circle: hidden from non-members; joining needs the circle's invite code.
 * Author names are always looked up from the user record (tokens do not carry the name).
 */
import crypto from 'crypto';
import { satsangRepo } from '../repositories/satsangRepo.js';
import { usersRepo } from '../repositories/index.js';
import { moderationService } from './moderationService.js';
import { satsangEvents, presenceRegistry } from './satsangRealtime.js';
import logger from '../logger.js';
import {
    ValidationError,
    NotFoundError,
    AuthorizationError,
    ConflictError,
    AppError,
} from '../middleware/responseHandler.js';

export const SATSANG_LIMITS = Object.freeze({
    nameMin: 3,
    nameMax: 60,
    descriptionMin: 10,
    descriptionMax: 280,
    textMax: 2000,
    reasonMax: 500,
    postsPage: 20,
    postsPageMax: 50,
    messagesPage: 50,
    messagesPageMax: 100,
    repliesPerPost: 200,
});

const HTML_TAG = /<\/?[a-zA-Z!?][^<>]*>/g;
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/**
 * Plain-text clean-up for anything a member writes: strips HTML tags and control characters,
 * normalises line breaks and enforces length. React escapes the result on render, so nothing
 * is double-escaped. Emoji and Indic scripts pass through untouched.
 */
export function cleanText(input, { max = SATSANG_LIMITS.textMax, min = 1, field = 'Message' } = {}) {
    if (typeof input !== 'string') throw new ValidationError(`${field} is required`);
    const text = input
        .replace(HTML_TAG, '')
        .replace(CONTROL_CHARS, '')
        .replace(/\r\n?/g, '\n')
        .replace(/\n{4,}/g, '\n\n\n')
        .trim();
    if (text.length < min) {
        throw new ValidationError(min <= 1 ? `${field} cannot be empty` : `${field} must be at least ${min} characters`);
    }
    if (text.length > max) throw new ValidationError(`${field} must be ${max} characters or fewer`);
    return text;
}

const toNum = (v) => Number(v);
const byNewest = (a, b) => (a.createdAt === b.createdAt ? String(b.id).localeCompare(String(a.id)) : b.createdAt.localeCompare(a.createdAt));
const cursorOf = (item) => `${item.createdAt}|${item.id}`;
/** True when item sorts strictly before the cursor (older). */
const isOlderThan = (item, cursor) => {
    const [at, id] = String(cursor).split('|');
    if (!at) return true;
    if (item.createdAt !== at) return item.createdAt < at;
    return String(item.id).localeCompare(id || '') < 0;
};
const pageSize = (raw, def, max) => {
    const n = parseInt(raw, 10);
    return Number.isFinite(n) && n > 0 ? Math.min(n, max) : def;
};

async function authorMap(userIds) {
    const wanted = new Set(userIds.map(String));
    const map = new Map();
    if (wanted.size === 0) return map;
    const users = await usersRepo.listAll();
    for (const u of users) {
        if (wanted.has(String(u.id))) {
            map.set(String(u.id), { id: Number(u.id), name: (u.name && String(u.name).trim()) || 'Member', avatarUrl: u.avatarUrl || null });
        }
    }
    return map;
}
const authorFrom = (map, userId) => map.get(String(userId)) || { id: Number(userId), name: 'Former member', avatarUrl: null };

const shapeMessage = (m, authors) => ({
    id: String(m.id),
    circleId: toNum(m.circleId),
    text: m.text,
    createdAt: m.createdAt,
    clientId: m.clientId || null,
    author: authorFrom(authors, m.userId),
});
const shapeReply = (r, authors) => ({
    id: String(r.id),
    postId: String(r.postId),
    circleId: toNum(r.circleId),
    text: r.text,
    createdAt: r.createdAt,
    author: authorFrom(authors, r.userId),
});

async function loadCircle(circleId) {
    const circle = await satsangRepo.findCircle(circleId);
    if (!circle) throw new NotFoundError('Circle');
    return circle;
}

/** Throws NotFound for private circles the viewer cannot see (their existence is not revealed). */
async function viewableCircle(circleId, viewer) {
    const circle = await loadCircle(circleId);
    const membership = viewer ? await satsangRepo.findMembership(circle.id, viewer.id) : null;
    if (circle.visibility === 'private' && !membership) throw new NotFoundError('Circle');
    return { circle, membership };
}

async function memberCircle(circleId, user) {
    const { circle, membership } = await viewableCircle(circleId, user);
    if (!membership) throw new AuthorizationError('Join this circle to take part');
    return { circle, membership };
}

function shapeCircle(circle, { members, posts, viewerMembership, creator }) {
    const isMember = Boolean(viewerMembership);
    return {
        id: toNum(circle.id),
        name: circle.name,
        description: circle.description,
        visibility: circle.visibility === 'private' ? 'private' : 'public',
        createdAt: circle.createdAt,
        lastActivityAt: circle.lastActivityAt || circle.createdAt,
        memberCount: members,
        postCount: posts,
        onlineCount: presenceRegistry.count(toNum(circle.id)),
        isMember,
        role: isMember ? viewerMembership.role : null,
        createdBy: creator || null,
        // Only members of a private circle can see its invite code.
        inviteCode: isMember && circle.visibility === 'private' ? circle.inviteCode : undefined,
    };
}

async function touchCircle(circleId, at) {
    try {
        await satsangRepo.updateCircle(circleId, { lastActivityAt: at });
    } catch (err) {
        logger.warn({ err: err.message, circleId }, 'Could not update circle activity time');
    }
}

export const satsangService = {
    async listCircles(viewer) {
        const [circles, memberships, posts] = await Promise.all([
            satsangRepo.listCircles(),
            satsangRepo.listMembers(),
            satsangRepo.listAllPosts(),
        ]);
        const memberCount = new Map();
        const mine = new Map();
        for (const m of memberships) {
            const key = String(m.circleId);
            memberCount.set(key, (memberCount.get(key) || 0) + 1);
            if (viewer && String(m.userId) === String(viewer.id)) mine.set(key, m);
        }
        const postCount = new Map();
        for (const p of posts) postCount.set(String(p.circleId), (postCount.get(String(p.circleId)) || 0) + 1);

        const visible = circles.filter((c) => c.visibility !== 'private' || mine.has(String(c.id)));
        const creators = await authorMap(visible.map((c) => c.createdBy));
        return visible
            .map((c) => shapeCircle(c, {
                members: memberCount.get(String(c.id)) || 0,
                posts: postCount.get(String(c.id)) || 0,
                viewerMembership: mine.get(String(c.id)) || null,
                creator: c.createdBy !== undefined ? authorFrom(creators, c.createdBy) : null,
            }))
            .sort((a, b) => String(b.lastActivityAt).localeCompare(String(a.lastActivityAt)));
    },

    async getCircle(circleId, viewer) {
        const { circle, membership } = await viewableCircle(circleId, viewer);
        const [members, posts, creators] = await Promise.all([
            satsangRepo.membersOf(circle.id),
            satsangRepo.postsOf(circle.id),
            authorMap([circle.createdBy]),
        ]);
        return shapeCircle(circle, {
            members: members.length,
            posts: posts.length,
            viewerMembership: membership,
            creator: authorFrom(creators, circle.createdBy),
        });
    },

    async createCircle({ name, description, visibility }, user) {
        const cleanName = cleanText(name, { min: SATSANG_LIMITS.nameMin, max: SATSANG_LIMITS.nameMax, field: 'Circle name' });
        const cleanDescription = cleanText(description, { min: SATSANG_LIMITS.descriptionMin, max: SATSANG_LIMITS.descriptionMax, field: 'Description' });
        moderationService.assertClean(cleanName, 'room');
        moderationService.assertClean(cleanDescription, 'room');

        const existing = await satsangRepo.listCircles();
        if (existing.some((c) => String(c.name).toLowerCase() === cleanName.toLowerCase())) {
            throw new ConflictError('A circle with this name already exists. Choose another name.');
        }

        const now = new Date().toISOString();
        const isPrivate = visibility === 'private';
        const circle = await satsangRepo.insertCircle({
            name: cleanName,
            description: cleanDescription,
            visibility: isPrivate ? 'private' : 'public',
            inviteCode: isPrivate ? crypto.randomBytes(6).toString('base64url') : null,
            createdBy: Number(user.id),
            createdAt: now,
            lastActivityAt: now,
        });
        const membership = await satsangRepo.addMember({ circleId: circle.id, userId: user.id, role: 'owner' });
        return shapeCircle(circle, {
            members: 1,
            posts: 0,
            viewerMembership: membership,
            creator: { id: Number(user.id), name: user.name, avatarUrl: user.avatarUrl || null },
        });
    },

    async joinCircle(circleId, user) {
        const circle = await loadCircle(circleId);
        const existing = await satsangRepo.findMembership(circle.id, user.id);
        if (circle.visibility === 'private' && !existing) {
            // Private circles are joined with an invite code (joinWithCode); do not reveal them here.
            throw new NotFoundError('Circle');
        }
        if (!existing) await satsangRepo.addMember({ circleId: circle.id, userId: user.id });
        return this._afterMembershipChange(circle, user.id, true);
    },

    async joinWithCode(inviteCode, user) {
        const code = typeof inviteCode === 'string' ? inviteCode.trim() : '';
        const digest = (v) => crypto.createHash('sha256').update(String(v)).digest();
        const circles = code ? await satsangRepo.listCircles() : [];
        const circle = circles.find((c) => c.visibility === 'private' && c.inviteCode
            && crypto.timingSafeEqual(digest(c.inviteCode), digest(code)));
        if (!circle) throw new AppError(404, 'No circle matches that invite code. Check the code and try again.');
        const existing = await satsangRepo.findMembership(circle.id, user.id);
        if (!existing) await satsangRepo.addMember({ circleId: circle.id, userId: user.id });
        return this._afterMembershipChange(circle, user.id, true);
    },

    async leaveCircle(circleId, user) {
        const { circle, membership } = await memberCircle(circleId, user);
        if (membership.role === 'owner') {
            throw new ValidationError('You started this circle, so you cannot leave it.');
        }
        await satsangRepo.removeMember(membership.id);
        return this._afterMembershipChange(circle, user.id, false);
    },

    async _afterMembershipChange(circle, userId, joined) {
        const members = await satsangRepo.membersOf(circle.id);
        satsangEvents.emit('membership_changed', {
            circleId: toNum(circle.id),
            userId: Number(userId),
            joined,
            visibility: circle.visibility,
            memberCount: members.length,
        });
        return this.getCircle(circle.id, joined ? { id: userId } : null).catch(() => ({ id: toNum(circle.id), memberCount: members.length, isMember: false }));
    },

    /** Used by the WebSocket service before subscribing a socket to a circle. */
    async subscriptionAccess(circleId, user) {
        const circle = await satsangRepo.findCircle(circleId);
        if (!circle) return { allowed: false, reason: 'not_found' };
        const membership = await satsangRepo.findMembership(circle.id, user.id);
        if (circle.visibility === 'private' && !membership) return { allowed: false, reason: 'forbidden' };
        return { allowed: true, isMember: Boolean(membership) };
    },

    // --- Posts and replies ---

    async listPosts(circleId, viewer, { before, limit } = {}) {
        const { circle } = await viewableCircle(circleId, viewer);
        const size = pageSize(limit, SATSANG_LIMITS.postsPage, SATSANG_LIMITS.postsPageMax);
        let posts = (await satsangRepo.postsOf(circle.id)).sort(byNewest);
        if (before) posts = posts.filter((p) => isOlderThan(p, before));
        const page = posts.slice(0, size);
        const replies = page.length ? await satsangRepo.repliesFor(page.map((p) => p.id)) : [];
        const authors = await authorMap([...page.map((p) => p.userId), ...replies.map((r) => r.userId)]);
        const repliesByPost = new Map();
        for (const r of replies.sort((a, b) => -byNewest(a, b))) {
            const key = String(r.postId);
            if (!repliesByPost.has(key)) repliesByPost.set(key, []);
            repliesByPost.get(key).push(shapeReply(r, authors));
        }
        return {
            items: page.map((p) => {
                const list = repliesByPost.get(String(p.id)) || [];
                return {
                    id: String(p.id),
                    circleId: toNum(p.circleId),
                    text: p.text,
                    createdAt: p.createdAt,
                    author: authorFrom(authors, p.userId),
                    replyCount: list.length,
                    replies: list.slice(-SATSANG_LIMITS.repliesPerPost),
                };
            }),
            nextCursor: posts.length > size ? cursorOf(page[page.length - 1]) : null,
        };
    },

    async createPost(circleId, { text }, user) {
        const { circle } = await memberCircle(circleId, user);
        const body = cleanText(text, { field: 'Post' });
        moderationService.assertClean(body, 'post');
        const now = new Date().toISOString();
        const saved = await satsangRepo.insertPost({ circleId: toNum(circle.id), userId: Number(user.id), text: body, createdAt: now });
        await touchCircle(circle.id, now);
        const authors = await authorMap([user.id]);
        const post = {
            id: String(saved.id),
            circleId: toNum(circle.id),
            text: body,
            createdAt: now,
            author: authorFrom(authors, user.id),
            replyCount: 0,
            replies: [],
        };
        satsangEvents.emit('post_created', { circleId: post.circleId, post });
        return post;
    },

    async createReply(circleId, postId, { text }, user) {
        const { circle } = await memberCircle(circleId, user);
        const post = await satsangRepo.findPost(postId);
        if (!post || String(post.circleId) !== String(circle.id)) throw new NotFoundError('Post');
        const body = cleanText(text, { field: 'Reply' });
        moderationService.assertClean(body, 'comment');
        const now = new Date().toISOString();
        const saved = await satsangRepo.insertReply({ postId: String(post.id), circleId: toNum(circle.id), userId: Number(user.id), text: body, createdAt: now });
        await touchCircle(circle.id, now);
        const authors = await authorMap([user.id]);
        const reply = shapeReply({ ...saved, postId: post.id, circleId: circle.id, userId: user.id, text: body, createdAt: now }, authors);
        satsangEvents.emit('reply_created', { circleId: reply.circleId, postId: reply.postId, reply });
        return reply;
    },

    // --- Chat ---

    async listMessages(circleId, viewer, { before, limit } = {}) {
        const { circle } = await viewableCircle(circleId, viewer);
        const size = pageSize(limit, SATSANG_LIMITS.messagesPage, SATSANG_LIMITS.messagesPageMax);
        let messages = (await satsangRepo.messagesOf(circle.id)).sort(byNewest);
        if (before) messages = messages.filter((m) => isOlderThan(m, before));
        const page = messages.slice(0, size);
        const authors = await authorMap(page.map((m) => m.userId));
        return {
            // Oldest first, ready to render top-to-bottom.
            items: page.slice().reverse().map((m) => shapeMessage(m, authors)),
            nextCursor: messages.length > size ? cursorOf(page[page.length - 1]) : null,
        };
    },

    async sendMessage(circleId, { text, clientId }, user) {
        const { circle } = await memberCircle(circleId, user);
        const body = cleanText(text, { field: 'Message' });
        moderationService.assertClean(body, 'chat');
        const safeClientId = typeof clientId === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(clientId) ? clientId : null;
        const now = new Date().toISOString();
        const saved = await satsangRepo.insertMessage({
            circleId: toNum(circle.id),
            userId: Number(user.id),
            text: body,
            clientId: safeClientId,
            createdAt: now,
        });
        await touchCircle(circle.id, now);
        const authors = await authorMap([user.id]);
        const message = shapeMessage({ ...saved, circleId: circle.id, userId: user.id, text: body, clientId: safeClientId, createdAt: now }, authors);
        satsangEvents.emit('message_created', { circleId: message.circleId, message });
        return message;
    },

    // --- Reports ---

    async report({ targetType, targetId, reason }, user) {
        const finders = {
            post: () => satsangRepo.findPost(targetId),
            reply: () => satsangRepo.findReply(targetId),
            message: () => satsangRepo.findMessage(targetId),
        };
        if (!finders[targetType]) throw new ValidationError('Choose what you are reporting');
        const target = await finders[targetType]();
        if (!target) throw new NotFoundError('Item');
        // Reporter must be able to see the item.
        await viewableCircle(target.circleId, user);

        const existing = await satsangRepo.findReport(user.id, targetType, String(target.id));
        if (existing) return { id: String(existing.id), status: existing.status || 'open', duplicate: true };

        const note = typeof reason === 'string' && reason.trim()
            ? cleanText(reason, { max: SATSANG_LIMITS.reasonMax, field: 'Reason' })
            : '';
        const saved = await satsangRepo.insertReport({
            targetType,
            targetId: String(target.id),
            circleId: toNum(target.circleId),
            reporterId: Number(user.id),
            reportedUserId: Number(target.userId),
            reason: note,
            status: 'open',
            createdAt: new Date().toISOString(),
        });
        logger.warn({ reportId: saved.id, targetType, targetId: String(target.id), circleId: target.circleId }, 'Satsang content reported');
        return { id: String(saved.id), status: 'open', duplicate: false };
    },
};
