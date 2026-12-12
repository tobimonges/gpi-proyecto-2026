'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { idRegistro } from '@/lib/catalogos';
import { database } from '@/lib/db';
import { validarRegistro } from '@/lib/validacion';
import type { EstadoFormulario } from '../datos-base/actions';

const ruta = '/mallas';
const fallo = (mensaje: string): EstadoFormulario => ({ estado: 'error', mensaje });

function mensajeSql(error: unknown, mensajes: Record<string, string>) {
  const { code, constraint } = error as { code?: string; constraint?: string };
  if (constraint === 'correlatividad_sin_ciclos') {
    return fallo('Esa correlatividad genera un ciclo. Revisá qué materias dependen entre sí.');
  }
  return fallo((code && mensajes[code]) || 'No se pudo completar la operación. Verificá la conexión con PostgreSQL e intentá nuevamente.');
}

function actualizar(id: number) {
  revalidatePath(ruta);
  revalidatePath(`${ruta}/${id}`);
}

export async function guardarMalla(id: number | null, _prev: EstadoFormulario, form: FormData): Promise<EstadoFormulario> {
  if (id !== null && !idRegistro(String(id))) return fallo('Malla inválida.');
  const datos = validarRegistro(form.get('codigo_plan'), form.get('nombre'), 'malla');
  if (!datos.ok) return fallo(datos.mensaje);
  const carrera = idRegistro(form.get('carrera_id'));
  const modalidad = idRegistro(form.get('modalidad_id'));
  if (carrera === null || modalidad === null) return fallo('Seleccioná la carrera y la modalidad.');

  const { codigo, nombre } = datos.registro;
  let guardada: number;
  try {
    const valores = [carrera, modalidad, codigo, nombre];
    const resultado = id === null
      ? await database().query<{id: number}>(
        'INSERT INTO malla(carrera_id, modalidad_id, codigo_plan, nombre) VALUES ($1, $2, $3, $4) RETURNING id', valores)
      : await database().query<{id: number}>(
        'UPDATE malla SET carrera_id=$1, modalidad_id=$2, codigo_plan=$3, nombre=$4 WHERE id=$5 RETURNING id', [...valores, id]);
    if (!resultado.rows[0]) return fallo('La malla ya no está disponible.');
    guardada = resultado.rows[0].id;
  } catch (error) {
    return mensajeSql(error, {
      '23505': 'Ya existe una malla con ese código para esta carrera y modalidad.',
      '23503': 'La carrera o modalidad seleccionada ya no está disponible.',
    });
  }
  actualizar(guardada);
  if (id === null && form.get('recorrido') !== 'si') redirect(`${ruta}/${guardada}`);
  return { estado: 'exito', id: guardada, mensaje: id === null ? 'Malla creada.' : 'Cambios de la malla guardados.' };
}

export async function eliminarMalla(id: number, _prev: EstadoFormulario, _form: FormData): Promise<EstadoFormulario> {
  if (!idRegistro(String(id))) return fallo('Malla inválida.');
  try {
    const resultado = await database().query('DELETE FROM malla WHERE id=$1', [id]);
    if (!resultado.rowCount) return fallo('La malla ya no está disponible.');
  } catch (error) {
    const dependencia = 'Quitá las materias de la malla antes de eliminarla.';
    return mensajeSql(error, { '23503': dependencia, '23001': dependencia });
  }
  actualizar(id);
  redirect(`${ruta}?eliminada=1`);
}

export async function guardarMateriaDeMalla(
  malla: number, asignacion: number | null, _prev: EstadoFormulario, form: FormData,
): Promise<EstadoFormulario> {
  if (!idRegistro(String(malla)) || (asignacion !== null && !idRegistro(String(asignacion)))) return fallo('La asignación es inválida.');
  const periodo = idRegistro(form.get('periodo'));
  if (periodo === null) return fallo('Ingresá un período entero mayor que cero.');
  const materia = idRegistro(form.get('materia_id'));
  if (asignacion === null && materia === null) return fallo('Seleccioná una materia del catálogo.');

  let asignacionGuardada: number;
  try {
    const resultado = asignacion === null
      ? await database().query<{ id: number }>('INSERT INTO malla_materia(malla_id, materia_id, periodo) VALUES ($1, $2, $3) RETURNING id', [malla, materia, periodo])
      : await database().query<{ id: number }>('UPDATE malla_materia SET periodo=$3 WHERE malla_id=$1 AND id=$2 RETURNING id', [malla, asignacion, periodo]);
    if (!resultado.rows[0]) return fallo('La materia ya no está en esta malla.');
    asignacionGuardada = resultado.rows[0].id;
  } catch (error) {
    return mensajeSql(error, {
      '23505': 'Esta materia ya pertenece a la malla. Podés moverla desde su período actual.',
      '23503': 'La materia o la malla ya no está disponible.',
    });
  }
  actualizar(malla);
  return { estado: 'exito', id: asignacionGuardada, mensaje: asignacion === null ? 'Materia incorporada a la malla.' : 'Período actualizado.' };
}

export async function quitarMateriaDeMalla(
  malla: number, asignacion: number, _prev: EstadoFormulario, _form: FormData,
): Promise<EstadoFormulario> {
  if (!idRegistro(String(malla)) || !idRegistro(String(asignacion))) return fallo('La asignación es inválida.');
  try {
    const resultado = await database().query('DELETE FROM malla_materia WHERE malla_id=$1 AND id=$2', [malla, asignacion]);
    if (!resultado.rowCount) return fallo('La materia ya no está en esta malla.');
  } catch (error) {
    const dependencia = 'Quitá las correlatividades en las que participa esta materia antes de retirarla.';
    return mensajeSql(error, { '23503': dependencia, '23001': dependencia });
  }
  actualizar(malla);
  redirect(`${ruta}/${malla}`);
}

export async function guardarCorrelatividades(
  malla: number, asignacion: number, _prev: EstadoFormulario, form: FormData,
): Promise<EstadoFormulario> {
  if (!idRegistro(String(malla)) || !idRegistro(String(asignacion))) return fallo('La asignación es inválida.');
  const requisitos = [...new Set(form.getAll('requisito').map(idRegistro))];
  if (requisitos.some(id => id === null || id === asignacion)) return fallo('Elegí otras materias de esta malla.');

  try {
    const client = await database().connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT id FROM malla WHERE id=$1 FOR NO KEY UPDATE', [malla]);
      const origen = await client.query('SELECT id FROM malla_materia WHERE malla_id=$1 AND id=$2 FOR KEY SHARE', [malla, asignacion]);
      if (!origen.rowCount) {
        await client.query('ROLLBACK');
        return fallo('La materia ya no está en esta malla.');
      }
      const valores = [malla, asignacion, requisitos];
      await client.query(`
        DELETE FROM correlatividad
         WHERE malla_id=$1 AND malla_materia_id=$2 AND NOT (prerrequisito_id = ANY($3::int[]))`, valores);
      await client.query(`
        INSERT INTO correlatividad(malla_id, malla_materia_id, prerrequisito_id)
        SELECT $1, $2, requisito.id FROM unnest($3::int[]) requisito(id)
        WHERE NOT EXISTS (
          SELECT 1 FROM correlatividad
           WHERE malla_id=$1 AND malla_materia_id=$2 AND prerrequisito_id=requisito.id
        )`, valores);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    return mensajeSql(error, { '23503': 'Alguna materia seleccionada ya no pertenece a esta malla.' });
  }
  actualizar(malla);
  return { estado: 'exito', mensaje: 'Correlatividades actualizadas.' };
}
