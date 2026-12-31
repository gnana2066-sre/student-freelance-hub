import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config.js';
import { getDataMode, initDatabase } from './db/index.js';
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import applicationRoutes from './routes/applications.js';
import portfolioRoutes from './routes/portfolio.js';
import govRoutes from './routes/govOpportunities.js';
import profileRoutes from './routes/profile.js';
import notificationRoutes from './routes/notifications.js';
import dashboardRoutes from './routes/dashboard.js';
import adminRoutes from './routes/admin.js';

const app = express();

const allowedOrigins = new Set(
  [
    config.clientUrl,
    config.vercelUrl,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ].filter(Boolean)
);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin requests, curl/server requests, configured origins, and *.vercel.app previews
      if (
        !origin ||
        allowedOrigins.has(origin) ||
        origin.endsWith('.vercel.app')
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

// Lazy one-time initialization so Vercel serverless cold starts work seamlessly
let initPromise: Promise<{ mode: 'postgres' | 'demo'; message: string }> | null = null;
app.use(async (_req, _res, next) => {
  try {
    if (!initPromise) {
      initPromise = initDatabase().then((status) => {
        console.log(`[DB] Mode: ${status.mode.toUpperCase()} — ${status.message}`);
        return status;
      });
    }
    await initPromise;
    next();
  } catch (err) {
    next(err);
  }
});

// Health & transparency endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Student Freelance Hub API',
    dataMode: getDataMode(),
    runtime: config.isServerless ? 'vercel-serverless' : 'node-server',
    recommendationProvider: config.recommendationProvider,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/gov-opportunities', govRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Global error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Server Error]', err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

export default app;
