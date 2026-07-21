import * as managerModel from '../models/managerModel.js';
import { comparePassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AppError } from '../utils/AppError.js';

// A valid bcrypt hash with no corresponding manager account. Comparing
// against this when the email isn't found keeps response time consistent
// between "unknown email" and "wrong password", preventing an attacker
// from enumerating valid manager emails via timing differences.
const DUMMY_PASSWORD_HASH = '$2a$12$RRCxuF0fI8U6EwcaSM.fg.0i/p6a6SpBKwK71TTjIKgCLoM0AP9BO';

/**
 * Authenticates a manager and returns a JWT. Always returns the same
 * generic message on failure, whether the email is unknown or the
 * password is wrong, so the response can't be used to enumerate accounts.
 */
export async function login(req, res) {
  const { email, password } = req.body;

  const manager = await managerModel.findByEmail(email);
  const isMatch = await comparePassword(password, manager?.password_hash ?? DUMMY_PASSWORD_HASH);

  if (!manager || !isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken({ sub: manager.id, email: manager.email });

  sendSuccess(res, {
    message: 'Login successful.',
    data: {
      token,
      manager: { id: manager.id, name: manager.name, email: manager.email },
    },
  });
}

/**
 * Returns the currently authenticated manager's profile, used by the
 * dashboard to restore a session from a stored token.
 */
export async function me(req, res) {
  const manager = await managerModel.findById(req.manager.id);

  if (!manager) {
    throw new AppError('Manager not found.', 404);
  }

  sendSuccess(res, { data: { manager } });
}
