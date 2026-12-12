import 'server-only';

import { database } from './db';

export type Malla = {
  id: number;
  codigo_plan: string;
  nombre: string;
  carrera_id: number;
  modalidad_id: number;
  carrera: string;
  modalidad: string;
  materias: number;
  periodos: number;
};

export type MateriaDeMalla = {
  id: number;
  materia_id: number;
  codigo: string;
  nombre: string;
  periodo: number;
  requisitos: number[];
};

const mallas = `
  SELECT m.*, c.nombre AS carrera, d.nombre AS modalidad,
         COALESCE(resumen.materias, 0) AS materias,
         COALESCE(resumen.periodos, 0) AS periodos
    FROM malla m JOIN carrera c ON c.id = m.carrera_id
    JOIN modalidad d ON d.id = m.modalidad_id
    LEFT JOIN LATERAL (
      SELECT count(*)::int AS materias, count(DISTINCT periodo)::int AS periodos
        FROM malla_materia WHERE malla_id = m.id
    ) resumen ON true`;

export async function listarMallas(busqueda: string) {
  return (await database().query<Malla>(`${mallas}
    WHERE strpos(
      translate(lower(concat_ws(' ', m.codigo_plan, m.nombre, c.nombre, d.nombre)), 'áéíóúü', 'aeiouu'),
      translate(lower($1), 'áéíóúü', 'aeiouu')
    ) > 0
    ORDER BY c.nombre, m.codigo_plan, d.nombre, m.id`, [busqueda.replaceAll('\0', '')])).rows;
}

export async function obtenerMalla(id: number) {
  return (await database().query<Malla>(`${mallas} WHERE m.id = $1`, [id])).rows[0];
}

export async function listarMateriasDeMalla(id: number) {
  return (await database().query<MateriaDeMalla>(`
    SELECT mm.id, mm.materia_id, ma.codigo, ma.nombre, mm.periodo,
           ARRAY(SELECT c.prerrequisito_id FROM correlatividad c
                 WHERE c.malla_id = mm.malla_id AND c.malla_materia_id = mm.id
                 ORDER BY c.prerrequisito_id) AS requisitos
      FROM malla_materia mm JOIN materia ma ON ma.id = mm.materia_id
     WHERE mm.malla_id = $1
     ORDER BY mm.periodo, ma.codigo`, [id])).rows;
}
