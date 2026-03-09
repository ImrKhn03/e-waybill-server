import Router from '@koa/router';
import * as hsnController from '../controllers/hsnController.js';
import { authenticate } from '../middleware/auth.js';

const router = new Router({ prefix: '/api/hsn' });

// All routes require authentication
router.use(authenticate);

router.get('/', hsnController.getHSNCodes);
router.post('/', hsnController.createHSNCode);
router.put('/:id', hsnController.updateHSNCode);
router.delete('/:id', hsnController.deleteHSNCode);

export default router;
