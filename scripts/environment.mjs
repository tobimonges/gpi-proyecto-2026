import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import pg from 'pg';

export const root = fileURLToPath(new URL('../', import.meta.url));
export function loadEnvironment() {
  const envFile = path.join(root, '.env');
  if (existsSync(envFile)) process.loadEnvFile(envFile);
  if (!process.env.DATABASE_URL) throw new Error('Configurá DATABASE_URL en el archivo .env para conectar con GPI.');
}
export function createClient() {
  loadEnvironment();
  return new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 });
}
