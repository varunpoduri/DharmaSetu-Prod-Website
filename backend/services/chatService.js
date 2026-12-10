import crypto from 'crypto';
import { chatsRepo } from '../repositories/index.js';
import {
    NotFoundError,
    AuthorizationError,
} from '../middleware/responseHandler.js';

export const chatService = {
    // Satsang circles, posts and chat live in satsangService.js (R8).

    // ==========================================
    // AI GURU CHAT HISTORY
    // ==========================================

    async getChatHistory(userId, currentUser) {
        if (currentUser.id !== userId && currentUser.role !== 'admin') {
            throw new AuthorizationError('Access denied');
        }
        return chatsRepo.getChatHistory(userId);
    },

    async saveChatHistory(userId, messages) {
        await chatsRepo.saveChatHistory(userId, messages);
    },

    // ==========================================
    // BOOKMARKS
    // ==========================================

    async getBookmarks(userId, currentUser) {
        if (currentUser.id !== userId && currentUser.role !== 'admin') {
            throw new AuthorizationError('Access denied');
        }
        return chatsRepo.getBookmarksByUserId(userId);
    },

    async createBookmark(userId, text, context) {
        const newBookmark = {
            id: crypto.randomUUID(),
            userId,
            text,
            context,
            timestamp: new Date().toISOString(),
        };
        await chatsRepo.insertBookmark(newBookmark);
        return newBookmark;
    },

    async deleteBookmark(bookmarkId, userId, isAdmin) {
        let result;
        if (isAdmin) {
            result = await chatsRepo.deleteBookmarkAdmin(bookmarkId);
        } else {
            result = await chatsRepo.deleteBookmark(bookmarkId, userId);
        }

        if (!result) {
            throw new NotFoundError('Bookmark');
        }
        return true;
    },
};
