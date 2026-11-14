import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { root, createClient } from './environment.mjs';

const command = process.argv[2];
const client = createClient();
try {
  await client.connect();
  if (command === 'migrate') {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(326, 1)');
    await client.query('CREATE TABLE IF NOT EXISTS __migraciones (archivo text PRIMARY KEY, sha256 text NOT NULL, aplicada_en timestamptz NOT NULL DEFAULT now())');
    const archivo = '001_schema.sql';
    const sql = await readFile(path.join(root, 'db', archivo), 'utf8');
    const sha = createHash('sha256').update(sql).digest('hex');
    const existing = await client.query('SELECT sha256 FROM __migraciones WHERE archivo=$1', [archivo]);
    if (existing.rowCount) {
      if (existing.rows[0].sha256 !== sha) throw new Error('La migración aplicada fue modificada. Conservá el original y agregá una migración nueva.');
      console.log('La estructura ya está aplicada; no se modificaron los datos.');
    } else {
      await client.query(sql);
      await client.query('INSERT INTO __migraciones(archivo,sha256) VALUES ($1,$2)', [archivo,sha]);
      console.log('Estructura creada: siete tablas del dominio y registro técnico de migración.');
    }
    await client.query('COMMIT');
  } else if (command === 'seed') {
    await client.query('BEGIN');
    await client.query(await readFile(path.join(root, 'db/002_demo.sql'), 'utf8'));
    await client.query('COMMIT');
    console.log('Ejemplo ficticio cargado: dos mallas y seis materias.');
  } else if (command === 'consultas') {
    console.table((await client.query(await readFile(path.join(root, 'db/003_consultas.sql'), 'utf8'))).rows);
  } else throw new Error('Usá migrate, seed o consultas.');
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});
  console.error(error.code ? `Operación rechazada (${error.code}). Revisá la estructura o los datos.` : error.message);
  process.exitCode = 1;
} finally { await client.end(); }
