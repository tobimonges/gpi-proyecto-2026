export type MateriaInput = { codigo: string; nombre: string };
export function validarMateria(codigo: unknown, nombre: unknown):
  { ok: true; materia: MateriaInput } | { ok: false; mensaje: string } {
  if (typeof codigo !== 'string' || typeof nombre !== 'string')
    return { ok: false, mensaje: 'Completá el código y el nombre de la materia.' };
  const materia = { codigo: codigo.trim().toUpperCase(), nombre: nombre.trim() };
  if (!materia.codigo || !materia.nombre)
    return { ok: false, mensaje: 'Completá el código y el nombre de la materia.' };
  if (materia.codigo.length > 30 || materia.nombre.length > 150)
    return { ok: false, mensaje: 'El código admite hasta 30 caracteres y el nombre hasta 150.' };
  if (materia.codigo.includes('\0') || materia.nombre.includes('\0'))
    return { ok: false, mensaje: 'El texto contiene un carácter no válido.' };
  return { ok: true, materia };
}
