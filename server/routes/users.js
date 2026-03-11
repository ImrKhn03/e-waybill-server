import Router from '@koa/router';
import * as userController from '../controllers/userController.js';
import { authenticate, requireTeamOwner } from '../middleware/auth.js';

const router = new Router({ prefix: '/api/users' });

// All routes require authentication AND teamOwner role
router.use(authenticate);
router.use(requireTeamOwner);

router.get('/', userController.getUsers);
router.get('/:id', userController.getUserById);
router.post('/', userController.createUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);
router.post('/:id/resend-invite', userController.resendInvite);

export default router;
