import app from './app.js';
import { env } from './config/env.js';
import { checkDbConnection } from './config/db.js';

const server = app.listen(env.port, async () => {
  console.log(`Fluidly API listening on http://localhost:${env.port}`);
  try {
    await checkDbConnection();
    console.log(`MySQL connected: ${env.db.host}:${env.db.port}/${env.db.database}`);
  } catch (err) {
    console.warn(`MySQL not yet reachable (${err.code || err.message}). Run schema.sql + seed.sql or check backend/.env.`);
  }
});

process.on('SIGINT', () => {
  server.close(() => process.exit(0));
});
