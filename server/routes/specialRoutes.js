import { Router } from 'express';
import * as specialController from '../controllers/specialController.js';
import {
  validateSpecialBody,
  validateStatusUpdate,
  validateIdParam,
} from '../validators/specialValidator.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadSpecialMedia } from '../middleware/uploadMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

// Admin routes are registered before "/:id" so Express doesn't match
// "admin" as an :id when resolving GET /api/specials/admin.
router.get('/admin', protect, asyncHandler(specialController.listAdmin));
router.get('/admin/:id', protect, validateIdParam(), asyncHandler(specialController.getAdmin));

router.get('/', asyncHandler(specialController.listPublic));
router.get('/:id', validateIdParam(), asyncHandler(specialController.getPublic));

router.post(
  '/',
  protect,
  uploadSpecialMedia,
  validateSpecialBody,
  asyncHandler(specialController.create)
);
router.put(
  '/:id',
  protect,
  validateIdParam(),
  uploadSpecialMedia,
  validateSpecialBody,
  asyncHandler(specialController.update)
);
router.patch(
  '/:id/status',
  protect,
  validateIdParam(),
  validateStatusUpdate,
  asyncHandler(specialController.updateStatus)
);
router.delete('/:id', protect, validateIdParam(), asyncHandler(specialController.remove));

export default router;
