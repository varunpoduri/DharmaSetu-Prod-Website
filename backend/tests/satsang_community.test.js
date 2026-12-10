import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { moderationService } from '../services/moderationService.js';
import { satsangService, cleanText } from '../services/satsangService.js';
import { SATSANG_COLLECTIONS } from '../repositories/satsangRepo.js';
import { usersRepo } from '../repositories/index.js';
import { ValidationError } from '../middleware/responseHandler.js';
import db from '../db.js';

const stamp = `${Date.now()}${Math.floor(Math.random() * 1e4)}`;
let owner;
let member;
let outsider;
const circleIds = [];

async function makeUser(label) {
    const u = await usersRepo.insert({
        name: `Satsang ${label} ${stamp}`,
        email: `satsang-${label}-${stamp}@example.test`,
        password: 'x',
        role: 'user',
        createdAt: new Date().toISOString(),
    });
    return { id: Number(u.id), name: u.name };
}

async function cleanup() {
    const ids = new Set(circleIds.map(String));
    for (const name of Object.values(SATSANG_COLLECTIONS)) {
        const rows = await db.read(name);
        for (const row of rows) {
            const circleId = name === SATSANG_COLLECTIONS.circles ? row.id : row.circleId;
            if (ids.has(String(circleId))) await db.delete(name, row.id);
        }
    }
    for (const u of [owner, member, outsider]) if (u) await usersRepo.deleteById(u.id);
}

describe('Satsang Community', () => {
    before(async () => {
        owner = await makeUser('owner');
        member = await makeUser('member');
        outsider = await makeUser('outsider');
    });
    after(cleanup);

    it('moderation allows reverent discussion', () => {
        for (const text of [
            'ॐ नमः शिवाय! Har Har Mahadev to all devotees.',
            'What is the true difference between Bhakti and Jnana in the Bhagavad Gita?',
        ]) {
            assert.doesNotThrow(() => moderationService.assertClean(text, 'post'));
        }
    });

    it('moderation rejects abuse', () => {
        for (const text of ['This is pure bullshit and nonsense', 'You are an idiot and a fool']) {
            assert.throws(() => moderationService.assertClean(text, 'chat'), ValidationError);
        }
    });

    it('cleanText strips HTML and control characters, keeps emoji and Indic text, enforces length', () => {
        assert.equal(cleanText('<b>Jai</b> <script>x</script>Shri Ram 🙏'), 'Jai xShri Ram 🙏');
        assert.equal(cleanText('ॐ\u0000 नमः'), 'ॐ नमः');
        assert.equal(cleanText('I <3 satsang and 2 < 3'), 'I <3 satsang and 2 < 3');
        assert.throws(() => cleanText('   '), ValidationError);
        assert.throws(() => cleanText('a'.repeat(2001)), ValidationError);
    });

    it('public circle: create, join, post, reply, chat with real author names and counts', async () => {
        const circle = await satsangService.createCircle({
            name: `Gita Study ${stamp}`,
            description: 'Reading one chapter of the Bhagavad Gita each week.',
            visibility: 'public',
        }, owner);
        circleIds.push(circle.id);
        assert.equal(circle.memberCount, 1);
        assert.equal(circle.role, 'owner');
        assert.equal(circle.inviteCode, undefined);

        // Duplicate names are refused.
        await assert.rejects(() => satsangService.createCircle({ name: `gita study ${stamp}`, description: 'Another circle with a clashing name.' }, member), (e) => e.statusCode === 409);

        // Non-members can read but not post.
        await assert.rejects(() => satsangService.createPost(circle.id, { text: 'Hello' }, member), (e) => e.statusCode === 403);
        const joined = await satsangService.joinCircle(circle.id, member);
        assert.equal(joined.memberCount, 2);
        assert.equal(joined.isMember, true);

        const post = await satsangService.createPost(circle.id, { text: 'Which verse stayed with you this week?' }, member);
        assert.equal(post.author.name, member.name, 'author name comes from the user record');
        const reply = await satsangService.createReply(circle.id, post.id, { text: 'Chapter 2, verse 47.' }, owner);
        assert.equal(reply.postId, post.id);
        assert.equal(reply.author.name, owner.name);

        const page = await satsangService.listPosts(circle.id, null, {});
        assert.equal(page.items.length, 1);
        assert.equal(page.items[0].replies.length, 1);
        assert.equal(page.items[0].replyCount, 1);

        const msg = await satsangService.sendMessage(circle.id, { text: 'Hari Om 🙏', clientId: 'c-1' }, member);
        assert.equal(msg.clientId, 'c-1');
        const messages = await satsangService.listMessages(circle.id, null, {});
        assert.equal(messages.items.at(-1).id, msg.id);

        const listed = (await satsangService.listCircles(null)).find((c) => c.id === circle.id);
        assert.equal(listed.memberCount, 2);
        assert.equal(listed.postCount, 1);
        assert.equal(listed.onlineCount, 0);

        // Owners cannot leave; members can.
        await assert.rejects(() => satsangService.leaveCircle(circle.id, owner), ValidationError);
        const left = await satsangService.leaveCircle(circle.id, member);
        assert.equal(left.memberCount, 1);
    });

    it('message pagination returns older pages with a cursor', async () => {
        const circle = await satsangService.createCircle({ name: `Japa Circle ${stamp}`, description: 'Daily japa and nama sankirtan together.' }, owner);
        circleIds.push(circle.id);
        for (let i = 0; i < 5; i++) {
            await satsangService.sendMessage(circle.id, { text: `Message ${i}` }, owner);
            await new Promise((r) => setTimeout(r, 3));
        }
        const first = await satsangService.listMessages(circle.id, null, { limit: 2 });
        assert.deepEqual(first.items.map((m) => m.text), ['Message 3', 'Message 4']);
        assert.ok(first.nextCursor);
        const second = await satsangService.listMessages(circle.id, null, { limit: 2, before: first.nextCursor });
        assert.deepEqual(second.items.map((m) => m.text), ['Message 1', 'Message 2']);
    });

    it('private circle: hidden from non-members, joined only with the invite code', async () => {
        const circle = await satsangService.createCircle({ name: `Family Sadhana ${stamp}`, description: 'A private circle for our family practice.', visibility: 'private' }, owner);
        circleIds.push(circle.id);
        assert.ok(circle.inviteCode, 'owner sees the invite code');

        assert.ok(!(await satsangService.listCircles(outsider)).some((c) => c.id === circle.id));
        assert.ok(!(await satsangService.listCircles(null)).some((c) => c.id === circle.id));
        await assert.rejects(() => satsangService.getCircle(circle.id, outsider), (e) => e.statusCode === 404);
        await assert.rejects(() => satsangService.listMessages(circle.id, null, {}), (e) => e.statusCode === 404);
        await assert.rejects(() => satsangService.joinCircle(circle.id, outsider), (e) => e.statusCode === 404);
        await assert.rejects(() => satsangService.joinWithCode('wrong-code', outsider), (e) => e.statusCode === 404);
        assert.deepEqual(await satsangService.subscriptionAccess(circle.id, outsider), { allowed: false, reason: 'forbidden' });

        const joined = await satsangService.joinWithCode(circle.inviteCode, outsider);
        assert.equal(joined.isMember, true);
        assert.equal((await satsangService.subscriptionAccess(circle.id, outsider)).allowed, true);
    });

    it('report records once per member and item', async () => {
        const circle = await satsangService.createCircle({ name: `Report Check ${stamp}`, description: 'Circle used to check the report action.' }, owner);
        circleIds.push(circle.id);
        const post = await satsangService.createPost(circle.id, { text: 'A post to report' }, owner);
        const first = await satsangService.report({ targetType: 'post', targetId: post.id, reason: 'Off topic' }, member);
        assert.equal(first.status, 'open');
        assert.equal(first.duplicate, false);
        const again = await satsangService.report({ targetType: 'post', targetId: post.id }, member);
        assert.equal(again.duplicate, true);
        assert.equal(again.id, first.id);
        await assert.rejects(() => satsangService.report({ targetType: 'message', targetId: 'missing-id' }, member), (e) => e.statusCode === 404);
    });
});
