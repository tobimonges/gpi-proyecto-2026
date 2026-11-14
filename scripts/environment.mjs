import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import pg from 'pg';

export const root = fileURLToPath(new URL('../', import.meta.url));
export function loadEnvironment() {
  const envFile = path.join(root, '.env.local');
  if (existsSync(envFile)) process.loadEnvFile(envFile);
  if (!process.env.DATABASE_URL) throw new Error('Falta DATABASE_URL. Ejecutá npm run db:local o configurá .env.local.');
}
export function createClient() {
  loadEnvironment();
  return new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 });
}
