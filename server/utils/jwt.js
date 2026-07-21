import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Signs a JWT for an authenticated manager. Keep the payload minimal
 * (id + email) — never embed the password hash or other sensitive data,
 * since JWT payloads are base64-encoded, not encrypted.
 */
export function signToken(payload) {
  return jwt.sign(payload, env.jwt.secret, { expiresIn: env.jwt.expiresIn });
}

/**
 * Verifies and decodes a JWT. Throws if the token is invalid, malformed,
 * or expired.
 */
export function verifyToken(token) {
  return jwt.verify(token, env.jwt.secret);
}
