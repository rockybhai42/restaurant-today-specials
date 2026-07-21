import { verifyToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';

/**
 * Protects manager-only routes. Expects "Authorization: Bearer <token>",
 * verifies the JWT, and attaches the decoded payload to req.manager for
 * downstream handlers.
 */
export function protect(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return next(new AppError('Not authorized. No token provided.', 401));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyToken(token);
    req.manager = { id: decoded.sub, email: decoded.email };
    next();
  } catch {
    next(new AppError('Not authorized. Invalid or expired token.', 401));
  }
}
