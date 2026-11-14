import 'server-only';
import { Pool } from 'pg';

const globalForPg = globalThis as unknown as { mallaPool?: Pool };
export function database() {
  if (!process.env.DATABASE_URL) throw new Error('Base de datos sin configurar.');
  if (!globalForPg.mallaPool) globalForPg.mallaPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5, connectionTimeoutMillis: 5000, idleTimeoutMillis: 10000,
  });
  return globalForPg.mallaPool;
}
export async function listarMaterias(): Promise<{ id: number; codigo: string; nombre: string }[]> {
  return (await database().query('SELECT id, codigo, nombre FROM materia ORDER BY codigo')).rows;
}
