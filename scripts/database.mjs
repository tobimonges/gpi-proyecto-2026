import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { root, createClient } from './environment.mjs';

const command = process.argv[2];
const tablas = ['facultad', 'modalidad', 'carrera', 'materia', 'malla', 'malla_materia', 'correlatividad'];

async function aplicarMigracion(client, faltantes) {
  await client.query('CREATE TABLE IF NOT EXISTS __migraciones (archivo text PRIMARY KEY, sha256 text NOT NULL, aplicada_en timestamptz NOT NULL DEFAULT now())');
  const archivo = '001_schema.sql';
  const sql = await readFile(path.join(root, 'db', archivo), 'utf8');
  const sha = createHash('sha256').update(sql).digest('hex');
  const existing = await client.query('SELECT sha256 FROM __migraciones WHERE archivo=$1', [archivo]);
  if (existing.rowCount) {
    if (existing.rows[0].sha256 !== sha)
      throw new Error('La migración aplicada fue modificada. Conservá el original y agregá una migración nueva.');
    if (faltantes.length)
      throw new Error(`La migración está registrada, pero faltan tablas: ${faltantes.join(', ')}.`);
    console.log('La estructura ya está aplicada.');
    return;
  }
  await client.query(sql);
  await client.query('INSERT INTO __migraciones(archivo,sha256) VALUES ($1,$2)', [archivo, sha]);
  console.log('Estructura preparada: siete tablas del dominio y registro técnico de migración.');
}

let client;
try {
  client = createClient();
  await client.connect();
  if (command === 'check') {
    console.table((await client.query('SELECT current_database() AS base, current_user AS usuario, inet_server_port() AS puerto')).rows);
    console.log('Conexión PostgreSQL verificada.');
  } else if (command === 'migrate' || command === 'prepare') {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(326, 1)');
    const { rows } = await client.query(
      'SELECT tabla, to_regclass(tabla) IS NOT NULL AS existe FROM unnest($1::text[]) AS tabla',
      [tablas],
    );
    const faltantes = rows.filter(row => !row.existe).map(row => row.tabla);
    if (command === 'prepare' && faltantes.length === 0) {
      await client.query('SELECT id,codigo,nombre FROM facultad LIMIT 0');
      await client.query('SELECT id,codigo,nombre FROM modalidad LIMIT 0');
      await client.query('SELECT id,codigo,nombre,facultad_id FROM carrera LIMIT 0');
      await client.query('SELECT id,codigo,nombre FROM materia LIMIT 0');
      console.log('La base configurada ya tiene la estructura del proyecto.');
    } else {
      if (command === 'prepare' && faltantes.length !== tablas.length)
        throw new Error(`La base tiene una estructura incompleta. Faltan: ${faltantes.join(', ')}.`);
      await aplicarMigracion(client, faltantes);
    }
    await client.query('COMMIT');
  } else if (command === 'seed') {
    await client.query('BEGIN');
    await client.query(await readFile(path.join(root, 'db/002_demo.sql'), 'utf8'));
    await client.query('COMMIT');
    console.log('Ejemplo ficticio cargado: dos mallas y seis materias.');
  } else if (command === 'seed-uaa') {
    client.on('notice', aviso => console.log(aviso.message));
    await client.query('BEGIN');
    await client.query(await readFile(path.join(root, 'db/004_uaa_2026.sql'), 'utf8'));
    await client.query('COMMIT');
    console.log('Malla de demostración UAA-SI-2026-P20 disponible en la base configurada.');
  } else if (command === 'consultas') {
    console.table((await client.query(await readFile(path.join(root, 'db/003_consultas.sql'), 'utf8'))).rows);
  } else throw new Error('Usá check, prepare, migrate, seed, seed-uaa o consultas.');
} catch (error) {
  await client?.query('ROLLBACK').catch(() => {});
  console.error(error.code ? `Operación rechazada (${error.code}). Revisá la estructura o los datos.` : error.message);
  process.exitCode = 1;
} finally { await client?.end(); }
