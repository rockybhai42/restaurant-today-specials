import { AppError } from '../utils/AppError.js';

const MAX_TEXT_LENGTH = 150;

function validateSpecialFields(body, errors) {
  const { title, dish_name: dishName, price, description } = body;

  if (!title || typeof title !== 'string' || !title.trim() || title.length > MAX_TEXT_LENGTH) {
    errors.push(`title is required and must be 1-${MAX_TEXT_LENGTH} characters.`);
  }

  if (
    !dishName ||
    typeof dishName !== 'string' ||
    !dishName.trim() ||
    dishName.length > MAX_TEXT_LENGTH
  ) {
    errors.push(`dish_name is required and must be 1-${MAX_TEXT_LENGTH} characters.`);
  }

  const numericPrice = Number(price);
  if (price === undefined || price === null || price === '' || !Number.isFinite(numericPrice) || numericPrice < 0) {
    errors.push('price is required and must be a non-negative number.');
  }

  if (description !== undefined && description !== null && typeof description !== 'string') {
    errors.push('description must be a string.');
  }
}

/**
 * Validates the body for both create and update — both require the same
 * full set of content fields (title, dish_name, price), matching PUT's
 * "replace the resource" semantics for update.
 */
export function validateSpecialBody(req, res, next) {
  const errors = [];
  validateSpecialFields(req.body, errors);

  if (errors.length > 0) {
    return next(new AppError('Validation failed.', 400, errors));
  }

  next();
}

export function validateStatusUpdate(req, res, next) {
  const { is_active: isActive } = req.body;

  if (typeof isActive !== 'boolean') {
    return next(
      new AppError('Validation failed.', 400, ['is_active is required and must be true or false.'])
    );
  }

  next();
}

/**
 * Validates that a route param is a positive integer id (e.g. /:id),
 * rejecting non-numeric or malformed values before they reach the model.
 */
export function validateIdParam(paramName = 'id') {
  return (req, res, next) => {
    const value = req.params[paramName];

    if (!/^\d+$/.test(value)) {
      return next(new AppError(`${paramName} must be a positive integer.`, 400));
    }

    next();
  };
}
