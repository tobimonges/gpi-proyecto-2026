export type MateriaInput = { codigo: string; nombre: string };
export function validarRegistro(codigo: unknown, nombre: unknown, entidad: string):
  { ok: true; registro: MateriaInput } | { ok: false; mensaje: string } {
  const incompleto = { ok: false as const, mensaje: `Completá el código y el nombre de la ${entidad}.` };
  if (typeof codigo !== 'string' || typeof nombre !== 'string') return incompleto;
  const registro = { codigo: codigo.trim().toUpperCase(), nombre: nombre.trim() };
  if (!registro.codigo || !registro.nombre) return incompleto;
  if (registro.codigo.length > 30 || registro.nombre.length > 150)
    return { ok: false, mensaje: 'El código admite hasta 30 caracteres y el nombre hasta 150.' };
  if (registro.codigo.includes('\0') || registro.nombre.includes('\0'))
    return { ok: false, mensaje: 'El texto contiene un carácter no válido.' };
  return { ok: true, registro };
}

export function validarMateria(codigo: unknown, nombre: unknown) {
  const resultado = validarRegistro(codigo, nombre, 'materia');
  return resultado.ok ? { ok: true as const, materia: resultado.registro } : resultado;
}
