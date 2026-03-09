import Router from '@koa/router';
import * as authController from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';

const router = new Router({ prefix: '/api/auth' });

// Public routes
router.post('/login', authController.login);

// Protected routes
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getMe);
router.post('/change-password', authenticate, authController.changePassword);

export default router;
