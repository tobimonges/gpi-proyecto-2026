import 'server-only';
import { Pool } from 'pg';
import { catalogos, type Catalogo, type Registro } from './catalogos';

const globalForPg = globalThis as unknown as { mallaPool?: Pool; mallaConnectionString?: string };
export function database() {
  if (!process.env.DATABASE_URL) throw new Error('Base de datos sin configurar.');
  if (!globalForPg.mallaPool || globalForPg.mallaConnectionString !== process.env.DATABASE_URL) {
    void globalForPg.mallaPool?.end().catch(() => {});
    globalForPg.mallaPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 3, connectionTimeoutMillis: 5000, idleTimeoutMillis: 30000,
    });
    globalForPg.mallaPool.on('error', () => {
      console.error('Se cerró una conexión inactiva de PostgreSQL.');
    });
    globalForPg.mallaConnectionString = process.env.DATABASE_URL;
  }
  return globalForPg.mallaPool;
}
function consultaCatalogo(catalogo: Catalogo) {
  if (catalogo === 'carreras') {
    return `SELECT r.id, r.codigo, r.nombre, r.facultad_id, f.nombre AS facultad
            FROM carrera r JOIN facultad f ON f.id = r.facultad_id`;
  }
  return `SELECT r.id, r.codigo, r.nombre FROM ${catalogos[catalogo].tabla} r`;
}

export async function listarRegistros(catalogo: Catalogo, busqueda = '') {
  const consulta = consultaCatalogo(catalogo);
  const filtro = busqueda
    ? 'WHERE strpos(lower(r.codigo), lower($1)) > 0 OR strpos(lower(r.nombre), lower($1)) > 0'
    : '';
  return (await database().query<Registro>(`${consulta} ${filtro} ORDER BY r.codigo`, busqueda ? [busqueda] : [])).rows;
}

export async function obtenerRegistro(catalogo: Catalogo, id: number) {
  return (await database().query<Registro>(`${consultaCatalogo(catalogo)} WHERE r.id = $1`, [id])).rows[0];
}
