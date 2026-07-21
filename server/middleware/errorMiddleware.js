import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { sendError } from '../utils/apiResponse.js';

/**
 * Translates Multer's internal errors (e.g. file too large) into the
 * project's standard message format. Multer errors carry a `code` but
 * aren't AppErrors, so they need explicit mapping here to avoid falling
 * through to a generic 500.
 */
function mapMulterError(err) {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return `File is too large. Maximum size is ${env.uploads.maxSizeMb}MB.`;
  }
  return 'File upload failed.';
}

/**
 * Catches requests to routes that don't exist and forwards them to
 * errorHandler as a standard 404, so unmatched routes still return the
 * project's consistent JSON envelope instead of Express's default HTML page.
 */
export function notFound(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

/**
 * Single place where every thrown/forwarded error is turned into a response.
 * Operational errors (AppError, with a known statusCode) send their own
 * message to the client. Unexpected errors are logged in full server-side
 * but only ever surface as a generic 500 message to the client.
 */
export function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    return sendError(res, { statusCode: 400, message: mapMulterError(err), errors: [] });
  }

  // express.json() throws a SyntaxError with a `body` property when the
  // request body isn't valid JSON — this is a client mistake (400), not
  // a server failure, and must be checked before the generic 500 branch.
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(res, { statusCode: 400, message: 'Invalid JSON in request body.', errors: [] });
  }

  const isOperationalError = err instanceof AppError;
  const statusCode = isOperationalError ? err.statusCode : 500;
  const message = isOperationalError ? err.message : 'Internal server error';

  if (env.nodeEnv === 'development') {
    console.error(err);
  } else if (!isOperationalError) {
    console.error(err.message);
  }

  return sendError(res, {
    statusCode,
    message,
    errors: err.errors ?? [],
  });
}
