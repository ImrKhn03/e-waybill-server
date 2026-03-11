import Router from '@koa/router';
import authRoutes from './auth.js';
import vendorRoutes from './vendors.js';
import billRoutes from './bills.js';
import hsnRoutes from './hsn.js';
import userRoutes from './users.js';
import ewayBillRoutes from './ewayBill.js';
import adminRoutes from './admin.js';
import teamRoutes from './team.js';
import superAdminRoutes from './superAdmin.js';

const router = new Router();

// Health check
router.get('/api/health', (ctx) => {
    ctx.body = {
        success: true,
        message: 'Optraze Billing API is running',
        timestamp: new Date().toISOString()
    };
});

// Mount route modules
router.use(authRoutes.routes());
router.use(vendorRoutes.routes());
router.use(billRoutes.routes());
router.use(hsnRoutes.routes());
router.use(userRoutes.routes());
router.use(ewayBillRoutes.routes());
router.use(adminRoutes.routes());
router.use(teamRoutes.routes());
router.use(superAdminRoutes.routes());

export default router;
