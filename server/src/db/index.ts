import pg from 'pg';
import { config } from '../config.js';
import { loadDemoState, saveDemoState, genId } from './demoStore.js';
import type { DatabaseState } from '../types.js';

const { Pool } = pg;

export type ActiveDataMode = 'postgres' | 'demo';

let activeMode: ActiveDataMode = 'demo';
let pool: pg.Pool | null = null;

export async function initDatabase(): Promise<{ mode: ActiveDataMode; message: string }> {
  if (config.dataMode === 'demo' || !config.databaseUrl) {
    loadDemoState();
    activeMode = 'demo';
    return {
      mode: 'demo',
      message: config.databaseUrl
        ? 'DATA_MODE=demo configured. Running with persisted local JSON demonstration store.'
        : 'DATABASE_URL not set. Running in clearly labelled Demonstration Mode (persisted local JSON store). PostgreSQL schema is ready at server/db/schema.sql.',
    };
  }

  try {
    pool = new Pool({
      connectionString: config.databaseUrl,
      ssl: config.pgSsl ? { rejectUnauthorized: false } : false,
      connectionTimeoutMillis: 4000,
    });
    await pool.query('SELECT 1');
    activeMode = 'postgres';
    // Ensure demo store cache is initialized only as fallback metadata if needed
    return {
      mode: 'postgres',
      message: 'Connected to PostgreSQL database.',
    };
  } catch (err) {
    pool = null;
    loadDemoState();
    activeMode = 'demo';
    if (config.dataMode === 'postgres') {
      console.error('[DB] DATA_MODE=postgres requested, but connection failed:', (err as Error).message);
    }
    return {
      mode: 'demo',
      message: `PostgreSQL unavailable (${(err as Error).message}). Automatically running in Demonstration Mode with persisted local JSON store.`,
    };
  }
}

export function getDataMode(): ActiveDataMode {
  return activeMode;
}

export function getPgPool(): pg.Pool | null {
  return pool;
}

/**
 * Returns the active application state object.
 * Note: Full SQL DDL and indexes are provided in `server/db/schema.sql` and `server/db/seed.sql`.
 * In Demonstration Mode, all mutations persist directly to `server/data/demo-store.json`.
 * When `DATABASE_URL` is connected in production, repositories can execute queries via `getPgPool()`.
 */
export function getState(): DatabaseState {
  return loadDemoState();
}

export function persistState(state: DatabaseState): void {
  saveDemoState(state);
}

export { genId };
