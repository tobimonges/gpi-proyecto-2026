'use server';

import { revalidatePath } from 'next/cache';
import { catalogos, esCatalogo, idRegistro, rutaCatalogo } from '@/lib/catalogos';
import { database } from '@/lib/db';
import { validarRegistro } from '@/lib/validacion';

export type EstadoFormulario = { estado: 'inicial' | 'error' | 'exito'; mensaje: string; id?: number };

function fallo(mensaje: string): EstadoFormulario {
  return { estado: 'error', mensaje };
}

export async function guardarRegistro(
  catalogo: string, registroId: number | null, _prev: EstadoFormulario, form: FormData,
): Promise<EstadoFormulario> {
  if (!esCatalogo(catalogo)) return fallo('Catálogo inválido.');
  if (registroId !== null && idRegistro(String(registroId)) === null) return fallo('Registro inválido.');

  const { tabla, singular } = catalogos[catalogo];
  const resultado = validarRegistro(form.get('codigo'), form.get('nombre'), singular);
  if (!resultado.ok) return fallo(resultado.mensaje);
  const { codigo, nombre } = resultado.registro;
  const facultadId = idRegistro(form.get('facultad_id'));
  if (catalogo === 'carreras' && facultadId === null) return fallo('Seleccioná una facultad.');

  let idGuardado: number;
  try {
    let afectados;
    if (catalogo === 'carreras') {
      afectados = registroId === null
        ? await database().query<{ id: number }>('INSERT INTO carrera(codigo,nombre,facultad_id) VALUES ($1,$2,$3) RETURNING id', [codigo, nombre, facultadId])
        : await database().query<{ id: number }>('UPDATE carrera SET codigo=$1,nombre=$2,facultad_id=$3 WHERE id=$4 RETURNING id', [codigo, nombre, facultadId, registroId]);
    } else {
      afectados = registroId === null
        ? await database().query<{ id: number }>(`INSERT INTO ${tabla}(codigo,nombre) VALUES ($1,$2) RETURNING id`, [codigo, nombre])
        : await database().query<{ id: number }>(`UPDATE ${tabla} SET codigo=$1,nombre=$2 WHERE id=$3 RETURNING id`, [codigo, nombre, registroId]);
    }
    if (!afectados.rows[0]) return fallo('El registro ya no está disponible.');
    idGuardado = afectados.rows[0].id;
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === '23505') return fallo(`Ya existe una ${singular} con ese código.`);
    if (code === '23503') return fallo('La facultad seleccionada ya no existe. Actualizá el catálogo y elegí otra.');
    return fallo('No se pudo guardar el registro. Verificá la conexión con PostgreSQL e intentá nuevamente.');
  }

  revalidatePath(rutaCatalogo(catalogo));
  if (catalogo === 'facultades') revalidatePath(rutaCatalogo('carreras'));
  const entidad = singular[0].toUpperCase() + singular.slice(1);
  return { estado: 'exito', id: idGuardado, mensaje: `${entidad} ${codigo} ${registroId === null ? 'guardada' : 'actualizada'} correctamente.` };
}

export async function eliminarRegistro(
  catalogo: string, registroId: number, _prev: EstadoFormulario, _form: FormData,
): Promise<EstadoFormulario> {
  if (!esCatalogo(catalogo) || idRegistro(String(registroId)) === null) return fallo('Registro inválido.');
  const { tabla, singular } = catalogos[catalogo];
  try {
    const resultado = await database().query(`DELETE FROM ${tabla} WHERE id=$1`, [registroId]);
    if (!resultado.rowCount) return fallo('El registro ya fue eliminado.');
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === '23503' || code === '23001')
      return fallo(`No se puede eliminar la ${singular} porque otros registros la utilizan.`);
    return fallo('No se pudo eliminar el registro. Verificá la conexión con PostgreSQL e intentá nuevamente.');
  }
  revalidatePath(rutaCatalogo(catalogo));
  if (catalogo === 'facultades') revalidatePath(rutaCatalogo('carreras'));
  return { estado: 'exito', mensaje: 'Registro eliminado.' };
}
