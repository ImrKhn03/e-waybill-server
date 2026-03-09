import Koa from 'koa';
import { koaBody } from 'koa-body';
import cors from '@koa/cors';
import serve from 'koa-static';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import config from './config/index.js';
import connectDB from './config/database.js';
import router from './routes/index.js';
import errorHandler from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = new Koa();

// Connect to MongoDB
connectDB();

// Middleware
app.use(errorHandler);

// CORS - allow all origins in production (Caddy handles this)
app.use(cors({
    origin: config.nodeEnv === 'production' ? '*' : 'http://localhost:5173',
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

// Serve static files and SPA fallback in production
if (config.nodeEnv === 'production') {
    const distPath = path.join(__dirname, '../client/dist');

    // Serve static files
    app.use(serve(distPath));

    // SPA fallback - serve index.html for all non-API routes
    app.use(async (ctx) => {
        if (!ctx.path.startsWith('/api')) {
            ctx.type = 'html';
            ctx.body = fs.createReadStream(path.join(distPath, 'index.html'));
        }
    });
}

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

