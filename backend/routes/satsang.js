/**
 * Satsang Community REST API — mounted at /api/chats/satsang (see routes/chats.js).
 *
 * Reads of public circles are open (logged-out visitors browse read-only); everything that
 * writes needs a signed-in session (2FA-pending temp tokens are refused) and is rate limited
 * per user. Real-time delivery of the same events goes over the WebSocket service (/ws).
 */
import express from 'express';
import joi from 'joi';
import rateLimit from 'express-rate-limit';
import { satsangService, SATSANG_LIMITS } from '../services/satsangService.js';
import { requireMember, optionalMember } from '../services/satsangAuth.js';
import { standardResponse, errorResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';

const router = express.Router();

// --- Per-user rate limits (in-memory, per process) ---
const perUser = (windowMs, limit, message) => rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    keyGenerator: (req) => `satsang-user-${req.satsangUser?.id ?? 'anon'}`,
    handler: (_req, res) => errorResponse(res, 429, message),
});
const limits = {
    createCircle: perUser(60 * 60 * 1000, 5, 'You can start up to 5 circles an hour. Try again later.'),
    join: perUser(10 * 60 * 1000, 30, 'Too many join attempts. Wait a few minutes and try again.'),
    post: perUser(10 * 60 * 1000, 10, 'You have posted a lot in a short time. Wait a few minutes before posting again.'),
    reply: perUser(10 * 60 * 1000, 30, 'You have replied a lot in a short time. Wait a few minutes before replying again.'),
    message: perUser(60 * 1000, 30, 'You are sending messages too quickly. Wait a moment and try again.'),
    report: perUser(60 * 60 * 1000, 20, 'You have sent many reports this hour. Try again later.'),
};

// --- Validation ---
const circleParams = joi.object({ circleId: joi.number().integer().positive().required() });
const postParams = joi.object({
    circleId: joi.number().integer().positive().required(),
    postId: joi.string().pattern(/^[A-Za-z0-9-]{1,64}$/).required(),
});
const pageQuery = joi.object({
    before: joi.string().max(120).optional(),
    limit: joi.number().integer().min(1).max(100).optional(),
});
const text = joi.string().max(SATSANG_LIMITS.textMax + 200).required();
const createCircleBody = joi.object({
    name: joi.string().max(SATSANG_LIMITS.nameMax + 20).required(),
    description: joi.string().max(SATSANG_LIMITS.descriptionMax + 40).required(),
    visibility: joi.string().valid('public', 'private').default('public'),
});
const joinCodeBody = joi.object({ inviteCode: joi.string().trim().min(4).max(64).required() });
const textBody = joi.object({ text });
const messageBody = joi.object({ text, clientId: joi.string().pattern(/^[A-Za-z0-9_-]{1,64}$/).optional() });
const reportBody = joi.object({
    targetType: joi.string().valid('post', 'reply', 'message').required(),
    targetId: joi.string().pattern(/^[A-Za-z0-9-]{1,64}$/).required(),
    reason: joi.string().allow('').max(SATSANG_LIMITS.reasonMax).optional(),
});

const handle = (fn, status = 200, message = '') => async (req, res, next) => {
    try {
        const data = await fn(req);
        return standardResponse(res, status, data, message);
    } catch (err) {
        next(err);
    }
};

// --- Circles ---
router.get('/circles', optionalMember, handle((req) => satsangService.listCircles(req.satsangUser)));

router.post('/circles', requireMember, limits.createCircle, validateRequest(createCircleBody),
    handle((req) => satsangService.createCircle(req.body, req.satsangUser), 201, 'Circle created'));

router.post('/circles/join', requireMember, limits.join, validateRequest(joinCodeBody),
    handle((req) => satsangService.joinWithCode(req.body.inviteCode, req.satsangUser), 200, 'Joined circle'));

router.get('/circles/:circleId', optionalMember, validateRequest(circleParams, 'params'),
    handle((req) => satsangService.getCircle(req.params.circleId, req.satsangUser)));

router.post('/circles/:circleId/join', requireMember, limits.join, validateRequest(circleParams, 'params'),
    handle((req) => satsangService.joinCircle(req.params.circleId, req.satsangUser), 200, 'Joined circle'));

router.post('/circles/:circleId/leave', requireMember, limits.join, validateRequest(circleParams, 'params'),
    handle((req) => satsangService.leaveCircle(req.params.circleId, req.satsangUser), 200, 'Left circle'));

// --- Posts and replies ---
router.get('/circles/:circleId/posts', optionalMember, validateRequest(circleParams, 'params'), validateRequest(pageQuery, 'query'),
    handle((req) => satsangService.listPosts(req.params.circleId, req.satsangUser, req.query)));

router.post('/circles/:circleId/posts', requireMember, limits.post, validateRequest(circleParams, 'params'), validateRequest(textBody),
    handle((req) => satsangService.createPost(req.params.circleId, req.body, req.satsangUser), 201, 'Posted'));

router.post('/circles/:circleId/posts/:postId/replies', requireMember, limits.reply, validateRequest(postParams, 'params'), validateRequest(textBody),
    handle((req) => satsangService.createReply(req.params.circleId, req.params.postId, req.body, req.satsangUser), 201, 'Replied'));

// --- Chat ---
router.get('/circles/:circleId/messages', optionalMember, validateRequest(circleParams, 'params'), validateRequest(pageQuery, 'query'),
    handle((req) => satsangService.listMessages(req.params.circleId, req.satsangUser, req.query)));

router.post('/circles/:circleId/messages', requireMember, limits.message, validateRequest(circleParams, 'params'), validateRequest(messageBody),
    handle((req) => satsangService.sendMessage(req.params.circleId, req.body, req.satsangUser), 201, 'Sent'));

// --- Reports ---
router.post('/reports', requireMember, limits.report, validateRequest(reportBody),
    handle((req) => satsangService.report(req.body, req.satsangUser), 201, 'Report received'));

export default router;
