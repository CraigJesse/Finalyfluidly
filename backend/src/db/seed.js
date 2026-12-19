import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedPath = path.resolve(__dirname, '../../../database/seed.sql');

async function seed() {
  const sql = fs.readFileSync(seedPath, 'utf8');
  const conn = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
    ssl: env.db.ssl ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
    multipleStatements: true,
  });
  try {
    console.log(`Applying seed data from ${seedPath}...`);
    await conn.query(sql);
    console.log('Database seeded successfully.');
  } finally {
    await conn.end();
  }
}

seed().catch((err) => {
  console.error('Database seed failed:', err.message);
  process.exit(1);
});
