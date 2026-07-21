import rateLimit from 'express-rate-limit';
import { sendError } from '../utils/apiResponse.js';

/**
 * Limits login attempts per IP to slow down brute-force password
 * guessing. Applied only to POST /api/auth/login, not globally — other
 * endpoints don't carry the same risk.
 */
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    sendError(res, {
      statusCode: 429,
      message: 'Too many login attempts. Please try again later.',
      errors: [],
    });
  },
});
