'use server';

import { revalidatePath } from 'next/cache';
import { database } from '@/lib/db';
import { validarMateria } from '@/lib/validacion';

export type FormState = { estado: 'inicial' | 'error' | 'exito'; mensaje: string };
export async function guardarMateria(_prev: FormState, form: FormData): Promise<FormState> {
  const resultado = validarMateria(form.get('codigo'), form.get('nombre'));
  if (!resultado.ok) return { estado: 'error', mensaje: resultado.mensaje };
  try {
    await database().query('INSERT INTO materia(codigo,nombre) VALUES ($1,$2)',
      [resultado.materia.codigo, resultado.materia.nombre]);
  } catch (error) {
    if ((error as { code?: string }).code === '23505')
      return { estado: 'error', mensaje: 'Ya existe una materia con ese código.' };
    return { estado: 'error', mensaje: 'No se pudo guardar la materia. Revisá la conexión con PostgreSQL e intentá nuevamente.' };
  }
  revalidatePath('/');
  return { estado: 'exito', mensaje: `Materia ${resultado.materia.codigo} guardada correctamente.` };
}
