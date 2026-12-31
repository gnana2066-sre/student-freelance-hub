import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const DEFAULT_DEMO_SECRET = 'sfh-dev-only-change-in-production-secret-key-2026';

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

export const config = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isServerless,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  vercelUrl: process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
  jwtSecret: process.env.JWT_SECRET || DEFAULT_DEMO_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  usingDefaultSecret: !process.env.JWT_SECRET,
  databaseUrl: (process.env.DATABASE_URL || '').trim(),
  pgSsl: process.env.PG_SSL === 'true',
  dataMode: (process.env.DATA_MODE || 'auto') as 'auto' | 'postgres' | 'demo',
  recommendationProvider: process.env.RECOMMENDATION_PROVIDER || 'rule-based',
  aiApiKey: process.env.AI_API_KEY || '',
  demoStorePath: isServerless
    ? '/tmp/sfh-demo-store.json'
    : path.resolve(__dirname, '../data/demo-store.json'),
};

if (config.nodeEnv === 'production' && config.usingDefaultSecret) {
  console.warn(
    '[SECURITY WARNING] JWT_SECRET is not set in production. Set a strong random JWT_SECRET in your environment.'
  );
}
