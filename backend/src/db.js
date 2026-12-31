import pg from 'pg';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { Pool } = pg;
const here = path.dirname(fileURLToPath(import.meta.url));
const hasDatabase = Boolean(process.env.DATABASE_URL);

export const pool = new Pool({
  ...(hasDatabase ? { connectionString: process.env.DATABASE_URL } : {}),
  ssl: process.env.NODE_ENV === 'production' && hasDatabase ? { rejectUnauthorized: false } : undefined,
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

export async function initializeDatabase() {
  if (!hasDatabase) {
    console.warn('DATABASE_URL ausente: API inicia em modo de configuração; rotas de conta exigem banco configurado.');
    return;
  }
  const sql = await fs.readFile(path.join(here, 'schema.sql'), 'utf8');
  await pool.query(sql);
}