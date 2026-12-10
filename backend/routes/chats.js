import express from 'express';
import joi from 'joi';
import { chatService } from '../services/chatService.js';
import { authenticate } from './middleware/auth.js';
import { standardResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';
import satsangRouter from './satsang.js';

const router = express.Router();

// --- Validation Schemas ---

const userIdParamsSchema = joi.object({
    userId: joi.number().integer().positive().required(),
});

const bookmarkIdParamsSchema = joi.object({
    id: joi.number().integer().positive().required(),
});

const saveHistorySchema = joi.object({
    messages: joi.array().required(),
});

const createBookmarkSchema = joi.object({
    text: joi.string().trim().min(1).max(5000).required(),
    context: joi.string().allow('', null),
});

// ==========================================
// SATSANG COMMUNITY (circles, posts, replies, chat, reports)
// ==========================================
// Replaces the old seeded rooms/messages endpoints (R8): real conversations only.
router.use('/satsang', satsangRouter);

// ==========================================
// AI GURU CHAT - Personal Chat History
// ==========================================

// GET user chat history
router.get('/history/:userId', authenticate, validateRequest(userIdParamsSchema, 'params'), async (req, res, next) => {
    try {
        const userId = parseInt(req.params.userId);
        const messages = await chatService.getChatHistory(userId, req.user);
        return standardResponse(res, 200, messages);
    } catch (error) {
        next(error);
    }
});

// SAVE user chat history
router.post('/history', authenticate, validateRequest(saveHistorySchema), async (req, res, next) => {
    try {
        await chatService.saveChatHistory(req.user.id, req.body.messages);
        return standardResponse(res, 200, null, 'History saved successfully');
    } catch (error) {
        next(error);
    }
});

// ==========================================
// BOOKMARKS
// ==========================================

// GET saved insights (bookmarks)
router.get('/bookmarks/:userId', authenticate, validateRequest(userIdParamsSchema, 'params'), async (req, res, next) => {
    try {
        const userId = parseInt(req.params.userId);
        const bookmarks = await chatService.getBookmarks(userId, req.user);
        return standardResponse(res, 200, bookmarks);
    } catch (error) {
        next(error);
    }
});

// SAVE bookmark
router.post('/bookmarks', authenticate, validateRequest(createBookmarkSchema), async (req, res, next) => {
    try {
        const bookmark = await chatService.createBookmark(req.user.id, req.body.text, req.body.context);
        return standardResponse(res, 201, { bookmark }, 'Insight bookmarked successfully');
    } catch (error) {
        next(error);
    }
});

// DELETE bookmark
router.delete('/bookmarks/:id', authenticate, validateRequest(bookmarkIdParamsSchema, 'params'), async (req, res, next) => {
    try {
        const bookmarkId = parseInt(req.params.id);
        const isAdmin = req.user.role === 'admin';
        await chatService.deleteBookmark(bookmarkId, req.user.id, isAdmin);
        return standardResponse(res, 200, null, 'Bookmark removed');
    } catch (error) {
        next(error);
    }
});

export default router;
