/**
 * Wraps an async Express handler so a rejected promise (or thrown error)
 * is forwarded to next(), reaching errorHandler instead of crashing the
 * process as an unhandled rejection.
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
