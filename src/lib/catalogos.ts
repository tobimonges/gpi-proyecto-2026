export const catalogos = {
  facultades: { tabla: 'facultad', titulo: 'Facultades', singular: 'facultad' },
  modalidades: { tabla: 'modalidad', titulo: 'Modalidades', singular: 'modalidad' },
  carreras: { tabla: 'carrera', titulo: 'Carreras', singular: 'carrera' },
  materias: { tabla: 'materia', titulo: 'Materias', singular: 'materia' },
} as const;

export type Catalogo = keyof typeof catalogos;
export type Registro = { id: number; codigo: string; nombre: string; facultad_id?: number; facultad?: string };

export function esCatalogo(valor: string): valor is Catalogo {
  return Object.hasOwn(catalogos, valor);
}

export function rutaCatalogo(catalogo: Catalogo) {
  return `/datos-base/${catalogo}`;
}

export function idRegistro(valor: unknown) {
  if (typeof valor !== 'string' || !/^[1-9][0-9]{0,9}$/.test(valor)) return null;
  const id = Number(valor);
  return id <= 2147483647 ? id : null;
}
