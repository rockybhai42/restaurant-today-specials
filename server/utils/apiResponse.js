/**
 * Sends a successful response using the project's fixed API envelope.
 */
export function sendSuccess(res, { statusCode = 200, message = 'Success', data = null } = {}) {
  return res.status(statusCode).json({ success: true, message, data });
}

/**
 * Sends a failure response using the project's fixed API envelope.
 */
export function sendError(res, { statusCode = 500, message = 'Something went wrong', errors = [] } = {}) {
  return res.status(statusCode).json({ success: false, message, errors });
}
