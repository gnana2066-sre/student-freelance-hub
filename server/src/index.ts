import { config } from './config.js';
import { initDatabase } from './db/index.js';
import app from './app.js';

async function start() {
  const dbStatus = await initDatabase();
  console.log(`[DB] Mode: ${dbStatus.mode.toUpperCase()} — ${dbStatus.message}`);
  app.listen(config.port, () => {
    console.log(`[API] Student Freelance Hub listening on http://localhost:${config.port}`);
  });
}

start();
