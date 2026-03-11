import Router from '@koa/router';
import * as superAdminController from '../controllers/superAdminController.js';
import { authenticate, requireAppAdmin } from '../middleware/auth.js';

const router = new Router({ prefix: '/api/super-admin' });

// All super-admin routes require authentication + appAdmin role
router.use(authenticate);
router.use(requireAppAdmin);

// Teams
router.get('/teams', superAdminController.getTeams);
router.get('/teams/count', superAdminController.getTeamsCount);

// Signup Requests
router.get('/signup-requests', superAdminController.getSignupRequests);
router.post('/signup-requests/:id/approve', superAdminController.approveSignupRequest);
router.post('/signup-requests/:id/reject', superAdminController.rejectSignupRequest);

export default router;
