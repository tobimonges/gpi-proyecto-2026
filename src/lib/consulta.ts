import 'server-only';

import { listarMateriasDeMalla, obtenerMalla } from './mallas';

export async function consultarPlan(id: number) {
  const [malla, materias] = await Promise.all([obtenerMalla(id), listarMateriasDeMalla(id)]);
  if (!malla) return null;

  const codigos = new Map(materias.map(materia => [materia.id, materia.codigo]));
  const periodos = new Map<number, MateriaConsultada[]>();
  for (const { codigo, nombre, periodo, requisitos } of materias) {
    const grupo = periodos.get(periodo) ?? [];
    grupo.push({
      codigo,
      nombre,
      correlatividades: requisitos.map(id => codigos.get(id)).filter(codigo => codigo !== undefined).sort(),
    });
    periodos.set(periodo, grupo);
  }
  return {
    malla,
    total: materias.length,
    periodos: Array.from(periodos, ([numero, materias]) => ({ numero, materias })),
  };
}

type MateriaConsultada = { codigo: string; nombre: string; correlatividades: string[] };
export type ConsultaMalla = NonNullable<Awaited<ReturnType<typeof consultarPlan>>>;
