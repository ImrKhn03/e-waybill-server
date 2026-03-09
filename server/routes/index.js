import Router from '@koa/router';
import authRoutes from './auth.js';
import vendorRoutes from './vendors.js';
import billRoutes from './bills.js';
import hsnRoutes from './hsn.js';
import userRoutes from './users.js';
import ewayBillRoutes from './ewayBill.js';
import config from '../config/index.js';

const router = new Router();

// Health check
router.get('/api/health', (ctx) => {
    ctx.body = {
        success: true,
        message: 'A.S. STEEL Billing API is running',
        timestamp: new Date().toISOString()
    };
});

// Company info (public)
router.get('/api/company', (ctx) => {
    ctx.body = {
        success: true,
        data: config.company
    };
});

// Mount route modules
router.use(authRoutes.routes());
router.use(vendorRoutes.routes());
router.use(billRoutes.routes());
router.use(hsnRoutes.routes());
router.use(userRoutes.routes());
router.use(ewayBillRoutes.routes());

export default router;
