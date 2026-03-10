import Router from '@koa/router';
import * as teamController from '../controllers/teamController.js';
import { authenticate } from '../middleware/auth.js';

const router = new Router({ prefix: '/api/team' });

router.use(authenticate);

router.get('/settings', teamController.getTeamSettings);
router.put('/settings', teamController.updateTeamSettings);

export default router;
