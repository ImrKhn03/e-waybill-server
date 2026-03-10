import Router from '@koa/router';
import * as adminController from '../controllers/adminController.js';
import { authenticate, requireTeamOwner } from '../middleware/auth.js';

const router = new Router({ prefix: '/api/admin' });

// All admin routes require authentication + teamOwner role
router.use(authenticate);
router.use(requireTeamOwner);

router.get('/pending-users', adminController.getPendingUsers);
router.post('/approve/:id', adminController.approveUser);
router.post('/reject/:id', adminController.rejectUser);

export default router;
