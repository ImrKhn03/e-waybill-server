import Router from '@koa/router';
import * as vendorController from '../controllers/vendorController.js';
import { authenticate } from '../middleware/auth.js';

const router = new Router({ prefix: '/api/vendors' });

// All routes require authentication
router.use(authenticate);

router.get('/', vendorController.getVendors);
router.get('/:id', vendorController.getVendorById);
router.get('/gstin/:gstin', vendorController.getVendorByGstin);
router.post('/', vendorController.createVendor);
router.put('/:id', vendorController.updateVendor);
router.delete('/:id', vendorController.deleteVendor);

export default router;
