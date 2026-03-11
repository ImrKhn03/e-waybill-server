import Koa from 'koa';
import { koaBody } from 'koa-body';
import cors from '@koa/cors';

import config from './config/index.js';
import connectDB from './config/database.js';
import router from './routes/index.js';
import errorHandler from './middleware/errorHandler.js';

const app = new Koa();

// Connect to MongoDB
connectDB();

// Middleware
app.use(errorHandler);

// CORS - allow all origins in production (Caddy handles this)
app.use(cors({
    origin: config.nodeEnv === 'production' ? '*' : '*',
    credentials: true
}));

app.use(koaBody({
    multipart: true,
    jsonLimit: '10mb'
}));

// Health check endpoint (for Docker health checks)
app.use(async (ctx, next) => {
    if (ctx.path === '/api/health') {
        ctx.body = { status: 'ok', timestamp: new Date().toISOString() };
        return;
    }
    await next();
});

// API Routes
app.use(router.routes());
app.use(router.allowedMethods());

// Start server
const PORT = config.port;
app.listen(PORT, () => {
    console.log(`
  ╔═══════════════════════════════════════════════════╗
  ║     A.S. STEEL - GST Billing Application          ║
  ║     Server running on http://localhost:${PORT}       ║
  ║     Environment: ${config.nodeEnv}                      ║
  ╚═══════════════════════════════════════════════════╝
  `);
});

export default app;

