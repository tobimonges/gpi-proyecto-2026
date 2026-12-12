import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { root, createClient } from './environment.mjs';

const archivo = path.join(root, 'db', '005_uaa_presenciales.json');
const planes = JSON.parse(await readFile(archivo, 'utf8'));
const client = createClient();
let nuevas = 0;
let existentes = 0;

try {
  await client.connect();
  await client.query('BEGIN');
  await client.query('SELECT pg_advisory_xact_lock(326, 20)');
  await client.query(`
    INSERT INTO modalidad (codigo, nombre) VALUES ('UAA-PRES', 'Presencial')
    ON CONFLICT (codigo) DO NOTHING`);

  for (const plan of planes) {
    const anterior = await client.query(`
      SELECT 1 FROM malla m JOIN carrera c ON c.id = m.carrera_id
      JOIN modalidad d ON d.id = m.modalidad_id
      WHERE m.codigo_plan = $1 AND c.codigo = $2 AND d.codigo = 'UAA-PRES'`,
    [plan.codigo, plan.carrera.codigo]);
    if (anterior.rowCount) {
      existentes++;
      continue;
    }

    await client.query(`
      INSERT INTO facultad (codigo, nombre) VALUES ($1, $2)
      ON CONFLICT (codigo) DO NOTHING`, [plan.facultad.codigo, plan.facultad.nombre]);
    await client.query(`
      INSERT INTO carrera (codigo, nombre, facultad_id)
      SELECT $1, $2, id FROM facultad WHERE codigo = $3
      ON CONFLICT (codigo) DO NOTHING`, [plan.carrera.codigo, plan.carrera.nombre, plan.facultad.codigo]);

    const { rows: [malla] } = await client.query(`
      INSERT INTO malla (carrera_id, modalidad_id, codigo_plan, nombre)
      SELECT c.id, d.id, $1, $2
      FROM carrera c CROSS JOIN modalidad d
      JOIN facultad f ON f.id = c.facultad_id
      WHERE c.codigo = $3 AND f.codigo = $4 AND d.codigo = 'UAA-PRES'
      RETURNING id`, [plan.codigo, plan.nombre, plan.carrera.codigo, plan.facultad.codigo]);
    if (!malla) throw new Error(`La facultad de la carrera ${plan.carrera.codigo} difiere de la fuente.`);

    const materias = JSON.stringify(plan.materias);
    await client.query(`
      INSERT INTO materia (codigo, nombre)
      SELECT codigo, nombre FROM jsonb_to_recordset($1::jsonb) AS fuente(codigo text, nombre text)
      ON CONFLICT (codigo) DO NOTHING`, [materias]);

    const { rows: conflictos } = await client.query(`
      SELECT m.codigo
      FROM jsonb_to_recordset($1::jsonb) AS fuente(codigo text, nombre text)
      JOIN materia m USING (codigo)
      WHERE lower(m.nombre) <> lower(fuente.nombre)`, [materias]);
    if (conflictos.length) {
      throw new Error(`En ${plan.codigo}, estos códigos ya tienen otro nombre: ${conflictos.map(fila => fila.codigo).join(', ')}.`);
    }

    await client.query(`
      INSERT INTO malla_materia (malla_id, materia_id, periodo)
      SELECT $1, m.id, fuente.periodo
      FROM jsonb_to_recordset($2::jsonb) AS fuente(codigo text, periodo int)
      JOIN materia m USING (codigo)`, [malla.id, materias]);

    const { rowCount: cargadas } = await client.query(`
      INSERT INTO correlatividad (malla_id, malla_materia_id, prerrequisito_id)
      SELECT $1, origen.id, destino.id
      FROM jsonb_to_recordset($2::jsonb) AS fuente(codigo text, requisitos text[])
      CROSS JOIN LATERAL unnest(fuente.requisitos) AS requisito(codigo)
      JOIN materia md ON md.codigo = requisito.codigo
      JOIN malla_materia destino ON destino.malla_id = $1 AND destino.materia_id = md.id
      JOIN materia mo ON mo.codigo = fuente.codigo
      JOIN malla_materia origen ON origen.malla_id = $1 AND origen.materia_id = mo.id`,
    [malla.id, materias]);
    const esperadas = plan.materias.reduce((total, materia) => total + materia.requisitos.length, 0);
    if (cargadas !== esperadas) throw new Error(`Faltan correlatividades en ${plan.codigo}.`);
    nuevas++;
  }

  await client.query('COMMIT');
  console.log(`Mallas presenciales UAA: ${nuevas} incorporadas, ${existentes} conservadas.`);
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
