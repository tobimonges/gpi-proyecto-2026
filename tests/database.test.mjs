import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';
import { createClient, root } from '../scripts/environment.mjs';

const admin = createClient();
const testName = `malla_test_${process.pid}_${Date.now()}`;
let created = false;
let testUrl;
let fixture;
async function connection() {
  const client = new pg.Client({ connectionString: testUrl, connectionTimeoutMillis: 5000 });
  await client.connect();
  return client;
}
async function transaction(fn) {
  const client = await connection();
  try { await client.query('BEGIN'); await fn(client); }
  finally { await client.query('ROLLBACK'); await client.end(); }
}
async function rejectsSql(client, sql, values, code) {
  await assert.rejects(client.query(sql, values), error => error.code === code);
}
before(async () => {
  await admin.connect();
  await admin.query(`CREATE DATABASE "${testName}"`);
  created = true;
  const url = new URL(process.env.DATABASE_URL);
  url.pathname = `/${testName}`;
  testUrl = url.toString();
  const client = await connection();
  try {
    await client.query(await readFile(path.join(root, 'db/001_schema.sql'), 'utf8'));
    await client.query(await readFile(path.join(root, 'db/002_demo.sql'), 'utf8'));
    fixture = (await client.query(`SELECT m.codigo_plan, mm.id, mm.malla_id, mm.materia_id, ma.codigo
      FROM malla_materia mm JOIN malla m ON m.id=mm.malla_id JOIN materia ma ON ma.id=mm.materia_id`)).rows;
  } finally { await client.end(); }
});
after(async () => {
  if (created && /^malla_test_\d+_\d+$/.test(testName)) await admin.query(`DROP DATABASE "${testName}" WITH (FORCE)`);
  await admin.end();
});
const item = (codigo, plan = 'DEMO-A') => fixture.find(row => row.codigo === codigo && row.codigo_plan === plan);

test('carga dos mallas y reutiliza materias en períodos diferentes', () => transaction(async c => {
  assert.equal((await c.query('SELECT count(*)::int AS n FROM materia')).rows[0].n, 6);
  assert.equal((await c.query('SELECT count(*)::int AS n FROM malla')).rows[0].n, 2);
  const rows = (await c.query(`SELECT mm.periodo FROM malla_materia mm JOIN materia ma ON ma.id=mm.materia_id
    WHERE ma.codigo='DEMO-PRO2' ORDER BY mm.periodo`)).rows;
  assert.deepEqual(rows.map(x => x.periodo), [2,3]);
}));
test('la consulta devuelve las ocho asignaciones y sus prerrequisitos', () => transaction(async c => {
  const rows = (await c.query(await readFile(path.join(root, 'db/003_consultas.sql'), 'utf8'))).rows;
  assert.equal(rows.length, 8);
  assert.equal(rows.find(r => r.plan === 'DEMO-A' && r.codigo === 'DEMO-BD1').prerrequisitos, 'DEMO-PRO2');
}));
test('permite varios prerrequisitos obligatorios', () => transaction(async c => {
  const a=item('DEMO-GPI'), b=item('DEMO-MAT2');
  await c.query('INSERT INTO correlatividad VALUES ($1,$2,$3)', [a.malla_id,a.id,b.id]);
  assert.equal((await c.query('SELECT count(*)::int n FROM correlatividad WHERE malla_materia_id=$1', [a.id])).rows[0].n, 2);
}));
test('rechaza código de materia duplicado', () => transaction(c =>
  rejectsSql(c, "INSERT INTO materia(codigo,nombre) VALUES ('DEMO-PRO1','Duplicada')", [], '23505')));
test('rechaza materia repetida en una malla', () => transaction(c => {
  const a=item('DEMO-PRO1');
  return rejectsSql(c,'INSERT INTO malla_materia(malla_id,materia_id,periodo) VALUES ($1,$2,2)',[a.malla_id,a.materia_id],'23505');
}));
test('rechaza período cero', () => transaction(c =>
  rejectsSql(c,'UPDATE malla_materia SET periodo=0 WHERE id=$1',[item('DEMO-PRO1').id],'23514')));
test('rechaza nombre compuesto solo por espacios', () => transaction(c =>
  rejectsSql(c,"INSERT INTO materia(codigo,nombre) VALUES ('VACIA','   ')",[],'23514')));
test('rechaza referencia inexistente', () => transaction(c =>
  rejectsSql(c,"INSERT INTO carrera(codigo,nombre,facultad_id) VALUES ('OTRA','Otra',2147483647)",[],'23503')));
test('rechaza prerrequisito de otra malla', () => transaction(c => {
  const a=item('DEMO-PRO2'), b=item('DEMO-PRO1','DEMO-B');
  return rejectsSql(c,'INSERT INTO correlatividad VALUES ($1,$2,$3)',[a.malla_id,a.id,b.id],'23503');
}));
test('rechaza autorreferencia', () => transaction(c => {
  const a=item('DEMO-PRO1');
  return rejectsSql(c,'INSERT INTO correlatividad VALUES ($1,$2,$3)',[a.malla_id,a.id,a.id],'23514');
}));
test('rechaza correlatividad duplicada', () => transaction(c => {
  const a=item('DEMO-PRO2'), b=item('DEMO-PRO1');
  return rejectsSql(c,'INSERT INTO correlatividad VALUES ($1,$2,$3)',[a.malla_id,a.id,b.id],'23505');
}));
test('rechaza ciclo de tres materias al insertar', () => transaction(c => {
  const a=item('DEMO-PRO1'), b=item('DEMO-BD1');
  return rejectsSql(c,'INSERT INTO correlatividad VALUES ($1,$2,$3)',[a.malla_id,a.id,b.id],'23514');
}));
test('rechaza ciclo al modificar un prerrequisito', () => transaction(c => {
  const a=item('DEMO-PRO2'), b=item('DEMO-BD1');
  return rejectsSql(c,'UPDATE correlatividad SET prerrequisito_id=$1 WHERE malla_id=$2 AND malla_materia_id=$3',[b.id,a.malla_id,a.id],'23514');
}));
test('rechaza ciclos introducidos por una inserción de varias filas', () => transaction(c => {
  const a=item('DEMO-MAT1'), b=item('DEMO-PRO1');
  return rejectsSql(c,'INSERT INTO correlatividad VALUES ($1,$2,$3),($1,$3,$2)',[a.malla_id,a.id,b.id],'23514');
}));
test('impide borrar una materia utilizada', () => transaction(c =>
  rejectsSql(c,'DELETE FROM materia WHERE id=$1',[item('DEMO-PRO1').materia_id],'23001')));
test('impide borrar una malla con materias', () => transaction(c =>
  rejectsSql(c,'DELETE FROM malla WHERE id=$1',[item('DEMO-PRO1').malla_id],'23001')));
test('la carga de demostración puede repetirse sin duplicar registros', () => transaction(async c => {
  await c.query(await readFile(path.join(root,'db/002_demo.sql'),'utf8'));
  assert.equal((await c.query('SELECT count(*)::int n FROM malla_materia')).rows[0].n,8);
}));
test('el ejemplo identifica el plan junto con su modalidad y no modifica otra malla', () => transaction(async c => {
  const extra = (await c.query(`INSERT INTO malla(carrera_id,modalidad_id,codigo_plan,nombre)
    SELECT c.id,mo.id,'DEMO-A','Otro plan virtual' FROM carrera c CROSS JOIN modalidad mo
    WHERE c.codigo='DEMO-CAR' AND mo.codigo='DEMO-VIRT' RETURNING id`)).rows[0].id;
  await c.query(await readFile(path.join(root,'db/002_demo.sql'),'utf8'));
  assert.equal((await c.query('SELECT count(*)::int n FROM malla_materia WHERE malla_id=$1',[extra])).rows[0].n,0);
}));
for (const isolation of ['READ COMMITTED','REPEATABLE READ']) {
  test(`dos conexiones no pueden aprobar un ciclo simultáneo (${isolation})`, { timeout: 10000 }, async () => {
    const first=await connection(), second=await connection();
    const a=item('DEMO-MAT1'), b=item('DEMO-PRO1');
    try {
      await first.query('BEGIN');
      await second.query(`BEGIN ISOLATION LEVEL ${isolation}`);
      await second.query("SET LOCAL statement_timeout='5s'");
      await second.query('SELECT count(*) FROM correlatividad');
      await first.query('INSERT INTO correlatividad VALUES ($1,$2,$3)',[a.malla_id,a.id,b.id]);
      const pending = second.query('INSERT INTO correlatividad VALUES ($1,$2,$3)',[a.malla_id,b.id,a.id])
        .then(() => ({ code: 'ACEPTADO' }), error => ({ code: error.code }));
      await new Promise(resolve => setTimeout(resolve,150));
      await first.query('COMMIT');
      const result=await pending;
      assert.ok(['23514','40001'].includes(result.code), `Resultado inesperado: ${result.code}`);
    } finally {
      await second.query('ROLLBACK');
      await first.query('ROLLBACK');
      await first.query('DELETE FROM correlatividad WHERE malla_id=$1 AND malla_materia_id=$2 AND prerrequisito_id=$3',[a.malla_id,a.id,b.id]);
      await first.end(); await second.end();
    }
  });
}
