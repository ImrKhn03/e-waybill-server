import Router from '@koa/router';
import { authenticate } from '../middleware/auth.js';
import { generateEwayBill, cancelEwayBill } from '../controllers/ewayBillController.js';

const router = new Router();

// All routes require authentication
router.use(authenticate);

// Generate e-way bill for existing bill
router.post('/bills/:id/eway-bill', generateEwayBill);

// Cancel e-way bill
router.delete('/bills/:id/eway-bill', cancelEwayBill);

export default router;
