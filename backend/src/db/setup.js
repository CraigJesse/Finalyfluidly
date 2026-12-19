import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');

async function setup() {
  const sql = fs.readFileSync(schemaPath, 'utf8');
  const conn = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    ssl: env.db.ssl ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
    multipleStatements: true,
  });
  try {
    console.log(`Applying schema from ${schemaPath}...`);
    await conn.query(sql);
    console.log('Database schema created successfully.');
  } finally {
    await conn.end();
  }
}

setup().catch((err) => {
  console.error('Schema setup failed:', err.message);
  process.exit(1);
});
