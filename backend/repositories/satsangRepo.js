/**
 * Satsang Community persistence: circles, memberships, posts, replies, chat messages, reports.
 *
 * Uses the shared collection API (SQLite document tables locally, mapped PostgreSQL tables
 * in production — see db/schema-map.js and migrations/004_satsang_community.sql).
 * These collections have no seed files on purpose: everything in them was written by members.
 */
import crypto from 'crypto';
import db from '../db.js';

export const SATSANG_COLLECTIONS = {
    circles: 'satsang_circles',
    members: 'satsang_members',
    posts: 'satsang_posts',
    replies: 'satsang_replies',
    messages: 'satsang_chat',
    reports: 'satsang_reports',
};
const C = SATSANG_COLLECTIONS;

const sameId = (a, b) => String(a) === String(b);
const newId = () => crypto.randomUUID();

// The SQLite driver picks "max id + 1" for new circles; serialise creation so two
// concurrent requests can never be given the same id.
let circleQueue = Promise.resolve();
const serialise = (fn) => {
    const run = circleQueue.then(fn, fn);
    circleQueue = run.catch(() => undefined);
    return run;
};

export const satsangRepo = {
    // --- Circles ---
    listCircles() {
        return db.read(C.circles);
    },
    async findCircle(circleId) {
        return db.findOne(C.circles, (c) => sameId(c.id, circleId));
    },
    insertCircle(circle) {
        return serialise(() => db.insert(C.circles, { ...circle }));
    },
    updateCircle(circleId, updates) {
        return db.update(C.circles, circleId, updates);
    },

    // --- Memberships ---
    listMembers() {
        return db.read(C.members);
    },
    async membersOf(circleId) {
        const all = await db.read(C.members);
        return all.filter((m) => sameId(m.circleId, circleId));
    },
    async findMembership(circleId, userId) {
        return db.findOne(C.members, (m) => sameId(m.circleId, circleId) && sameId(m.userId, userId));
    },
    addMember({ circleId, userId, role = 'member' }) {
        return db.insert(C.members, {
            id: newId(),
            circleId: Number(circleId),
            userId: Number(userId),
            role,
            joinedAt: new Date().toISOString(),
        });
    },
    removeMember(membershipId) {
        return db.delete(C.members, membershipId);
    },

    // --- Posts and replies ---
    async postsOf(circleId) {
        const all = await db.read(C.posts);
        return all.filter((p) => sameId(p.circleId, circleId));
    },
    async findPost(postId) {
        return db.findOne(C.posts, (p) => sameId(p.id, postId));
    },
    insertPost(post) {
        return db.insert(C.posts, { id: newId(), ...post });
    },
    async repliesFor(postIds) {
        const wanted = new Set(postIds.map(String));
        const all = await db.read(C.replies);
        return all.filter((r) => wanted.has(String(r.postId)));
    },
    async findReply(replyId) {
        return db.findOne(C.replies, (r) => sameId(r.id, replyId));
    },
    insertReply(reply) {
        return db.insert(C.replies, { id: newId(), ...reply });
    },
    listAllPosts() {
        return db.read(C.posts);
    },

    // --- Chat ---
    async messagesOf(circleId) {
        const all = await db.read(C.messages);
        return all.filter((m) => sameId(m.circleId, circleId));
    },
    async findMessage(messageId) {
        return db.findOne(C.messages, (m) => sameId(m.id, messageId));
    },
    insertMessage(message) {
        return db.insert(C.messages, { id: newId(), ...message });
    },

    // --- Reports ---
    async findReport(reporterId, targetType, targetId) {
        return db.findOne(C.reports, (r) => sameId(r.reporterId, reporterId) && r.targetType === targetType && sameId(r.targetId, targetId));
    },
    insertReport(report) {
        return db.insert(C.reports, { id: newId(), ...report });
    },
};
