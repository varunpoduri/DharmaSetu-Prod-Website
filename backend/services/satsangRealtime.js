/**
 * Glue between the Satsang service (REST) and the WebSocket service, without a circular import.
 *
 *  - satsangEvents: the service emits 'message_created', 'post_created', 'reply_created' and
 *    'membership_changed'; the WebSocket service broadcasts them to the circle's subscribers.
 *  - presence: how many distinct signed-in people have a circle open right now (real counts only).
 */
import { EventEmitter } from 'node:events';

export const satsangEvents = new EventEmitter();
satsangEvents.setMaxListeners(50);

// circleId -> Map<userId, openSocketCount>
const presence = new Map();

export const presenceRegistry = {
    add(circleId, userId) {
        if (!presence.has(circleId)) presence.set(circleId, new Map());
        const users = presence.get(circleId);
        users.set(userId, (users.get(userId) || 0) + 1);
    },
    remove(circleId, userId) {
        const users = presence.get(circleId);
        if (!users) return;
        const n = (users.get(userId) || 0) - 1;
        if (n > 0) users.set(userId, n);
        else users.delete(userId);
        if (users.size === 0) presence.delete(circleId);
    },
    /** Distinct people with this circle open. */
    count(circleId) {
        return presence.get(circleId)?.size || 0;
    },
    reset() {
        presence.clear();
    },
};
