import { Router } from 'express';
import { login, me } from '../controllers/authController.js';
import { validateLogin } from '../validators/authValidator.js';
import { protect } from '../middleware/authMiddleware.js';
import { loginRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.post('/login', loginRateLimiter, validateLogin, asyncHandler(login));
router.get('/me', protect, asyncHandler(me));

export default router;
