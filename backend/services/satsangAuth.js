/**
 * Session-token checks shared by the Satsang REST routes and the WebSocket service.
 *
 * Mirrors the `authenticate` middleware (HS256 only, same secret, revocation list) and adds
 * two rules that middleware does not enforce:
 *   - 2FA-pending temporary tokens (`mfaTemp`) are not a session and are rejected;
 *   - the user must still exist. The display name always comes from the user record,
 *     because access tokens do not carry it.
 */
import jwt from 'jsonwebtoken';
import { isTokenRevoked } from './authService.js';
import { usersRepo } from '../repositories/index.js';

const JWT_VERIFY_OPTIONS = { algorithms: ['HS256'] };
const getSecret = () => process.env.JWT_SECRET || 'your_jwt_secret_here';

/** Public profile fields only (never email, phone or role details beyond role). */
export const publicUser = (user) => ({
    id: Number(user.id),
    name: (user.name && String(user.name).trim()) || 'Member',
    avatarUrl: user.avatarUrl || null,
    role: user.role || 'user',
});

/**
 * Verify a bearer/access token. Resolves to { ok: true, user, exp } or { ok: false, reason }.
 * reason is one of: missing, invalid, expired, revoked, mfa_pending, unknown_user.
 */
export async function verifySessionToken(rawToken) {
    if (!rawToken || typeof rawToken !== 'string') return { ok: false, reason: 'missing' };
    const token = rawToken.startsWith('Bearer ') ? rawToken.slice(7) : rawToken;
    let decoded;
    try {
        decoded = jwt.verify(token, getSecret(), JWT_VERIFY_OPTIONS);
    } catch (err) {
        return { ok: false, reason: err && err.name === 'TokenExpiredError' ? 'expired' : 'invalid' };
    }
    if (!decoded || typeof decoded !== 'object' || decoded.id === undefined) return { ok: false, reason: 'invalid' };
    if (decoded.mfaTemp) return { ok: false, reason: 'mfa_pending' };
    if (decoded.jti && isTokenRevoked(decoded.jti)) return { ok: false, reason: 'revoked' };

    const user = await usersRepo.findById(decoded.id);
    if (!user) return { ok: false, reason: 'unknown_user' };
    return { ok: true, user: publicUser(user), exp: typeof decoded.exp === 'number' ? decoded.exp : null };
}

const bearerFrom = (req) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) return null;
    return header.slice(7).trim() || null;
};

/** Express middleware: a signed-in member is required. Sets req.satsangUser. */
export const requireMember = async (req, res, next) => {
    try {
        const result = await verifySessionToken(bearerFrom(req));
        if (!result.ok) {
            const message = result.reason === 'missing'
                ? 'Sign in to take part in Satsang'
                : result.reason === 'mfa_pending'
                    ? 'Finish two-step verification to continue'
                    : 'Your session has ended. Sign in again.';
            return res.status(401).json({ success: false, error: message, details: null, timestamp: new Date().toISOString() });
        }
        req.satsangUser = result.user;
        next();
    } catch (err) {
        next(err);
    }
};

/** Express middleware: identify the viewer when a valid token is sent; otherwise browse anonymously. */
export const optionalMember = async (req, _res, next) => {
    try {
        const token = bearerFrom(req);
        if (token) {
            const result = await verifySessionToken(token);
            if (result.ok) req.satsangUser = result.user;
        }
        next();
    } catch (err) {
        next(err);
    }
};
