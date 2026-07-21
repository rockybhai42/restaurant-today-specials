/**
 * Operational error carrying an HTTP status code and optional field-level
 * error details, so it can be thrown from anywhere (controllers, services,
 * validators) and handled uniformly by errorMiddleware.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, errors = []) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}
