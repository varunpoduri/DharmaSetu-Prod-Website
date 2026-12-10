import db from '../db.js';

export const chatsRepo = {
    // Satsang circles and chat moved to satsangRepo.js (R8: no seeded rooms or messages).

    // --- AI Guru Chat History ---

    async getChatHistory(userId) {
        const id = Number(userId);
        const histories = await db.read('chat_history');
        const userHistory = histories.find((h) => Number(h.userId) === id);
        return userHistory ? userHistory.messages : [];
    },

    async saveChatHistory(userId, messages) {
        const id = Number(userId);
        let histories = await db.read('chat_history');
        const index = histories.findIndex((h) => Number(h.userId) === id);

        if (index > -1) {
            histories[index].messages = messages;
            histories[index].lastUpdated = new Date().toISOString();
        } else {
            histories.push({
                userId: id,
                messages,
                lastUpdated: new Date().toISOString(),
            });
        }

        await db.write('chat_history', histories);
    },

    // --- Bookmarks ---

    async getBookmarksByUserId(userId) {
        const id = Number(userId);
        const all = await db.read('bookmarks');
        return all.filter((b) => Number(b.userId) === id);
    },

    async insertBookmark(bookmark) {
        return db.insert('bookmarks', bookmark);
    },

    async deleteBookmark(bookmarkId, userId) {
        let bookmarks = await db.read('bookmarks');
        const index = bookmarks.findIndex(
            (b) => String(b.id) === String(bookmarkId) && String(b.userId) === String(userId)
        );
        if (index === -1) return null;
        bookmarks.splice(index, 1);
        await db.write('bookmarks', bookmarks);
        return true;
    },

    /**
     * Admin-aware bookmark deletion — allows admin to delete any bookmark.
     */
    async deleteBookmarkAdmin(bookmarkId) {
        let bookmarks = await db.read('bookmarks');
        const index = bookmarks.findIndex((b) => String(b.id) === String(bookmarkId));
        if (index === -1) return null;
        bookmarks.splice(index, 1);
        await db.write('bookmarks', bookmarks);
        return true;
    },
};
