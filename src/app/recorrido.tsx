'use client';

import Link from 'next/link';
import { createContext, useContext, useEffect, useId, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';

const clave = 'gpi-recorrido-v1';
const pasos = ['invitacion', 'omitido', 'alta', 'materia-guardada', 'crear', 'incorporar', 'correlatividades', 'reporte', 'final'] as const;
type Paso = (typeof pasos)[number];
type Materia = { id: number; codigo: string };
type Progreso = {
  paso: Paso;
  materia?: Materia;
  malla?: number;
  asignacion?: number;
};
const RecorridoContexto = createContext<{
  progreso: Progreso | null;
  actualizar: Dispatch<SetStateAction<Progreso | null>>;
} | null>(null);

function esId(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor > 0 && valor <= 2147483647;
}

function leerProgreso(): Progreso {
  try {
    const guardado = JSON.parse(localStorage.getItem(clave) ?? 'null') as Progreso | null;
    if (guardado && pasos.includes(guardado.paso)) {
      const { paso, materia, malla, asignacion } = guardado;
      const requiereMateria = ['materia-guardada', 'crear', 'incorporar', 'correlatividades', 'reporte'].includes(paso);
      const requiereMalla = ['incorporar', 'correlatividades', 'reporte'].includes(paso);
      if ((!requiereMateria || (esId(materia?.id) && typeof materia?.codigo === 'string')) &&
          (!requiereMalla || esId(malla)) &&
          (paso !== 'correlatividades' || esId(asignacion))) return guardado;
    }
  } catch {}
  return { paso: 'invitacion' };
}

export function ProveedorRecorrido({ children }: { children: ReactNode }) {
  const [progreso, actualizar] = useState<Progreso | null>(null);
  useEffect(() => actualizar(leerProgreso()), []);
  useEffect(() => {
    if (progreso) {
      try { localStorage.setItem(clave, JSON.stringify(progreso)); } catch {}
    }
  }, [progreso]);
  return <RecorridoContexto.Provider value={{ progreso, actualizar }}>{children}</RecorridoContexto.Provider>;
}

export function useRecorrido() {
  const contexto = useContext(RecorridoContexto);
  if (!contexto) throw new Error('Falta el proveedor del recorrido.');
  return contexto;
}

function destino(progreso: Progreso | null) {
  switch (progreso?.paso) {
    case 'alta': return '/datos-base/materias#ficha';
    case 'materia-guardada':
    case 'crear': return '/mallas/nueva';
    case 'incorporar': return `/mallas/${progreso.malla}#editor-materia`;
    case 'correlatividades': return `/mallas/${progreso.malla}?materia=${progreso.asignacion}#editor-materia`;
    case 'reporte': return `/consulta/${progreso.malla}`;
    default: return null;
  }
}

export function AccesoRecorrido({ cerrar }: { cerrar?: () => void }) {
  const { progreso, actualizar } = useRecorrido();
  const href = destino(progreso);
  return <Link className="recorrido-link" href={href ?? '/datos-base/materias#ficha'} onNavigate={() => {
    if (!href) actualizar({ paso: 'alta' });
    if (progreso?.paso === 'materia-guardada') actualizar({ ...progreso, paso: 'crear' });
    cerrar?.();
  }}>
    {href ? 'Retomar recorrido' : 'Iniciar recorrido'}
  </Link>;
}

export function InvitacionRecorrido() {
  const { progreso, actualizar } = useRecorrido();
  if (progreso?.paso !== 'invitacion') return null;
  return <aside className="recorrido-invitacion" aria-label="Primer recorrido">
    <div><strong>Armá tu primera malla</strong><p>Registrá una materia y seguí los pasos hasta ver el reporte.</p></div>
    <div className="recorrido-acciones">
      <AccesoRecorrido />
      <button className="secondary" type="button" onClick={() => actualizar({ paso: 'omitido' })}>Ahora no</button>
    </div>
  </aside>;
}

export function PistaRecorrido({ lugar, malla, asignacion }: {
  lugar: 'alta' | 'crear' | 'editor' | 'consulta';
  malla?: number;
  asignacion?: number;
}) {
  const { progreso, actualizar } = useRecorrido();
  const tituloId = useId();
  if (!progreso) return null;

  const { paso } = progreso;
  const mismoPlan = malla !== undefined && progreso.malla === malla;
  let numero: number;
  let titulo: string;
  let indicacion: ReactNode;
  let accion: ReactNode;

  if (lugar === 'alta' && (paso === 'alta' || paso === 'materia-guardada')) {
    numero = 1;
    titulo = 'Registrá una materia';
    indicacion = paso === 'alta'
      ? 'Ingresá el código y el nombre, y elegí Guardar materia.'
      : <><strong>{progreso.materia?.codigo}</strong> ya está en el catálogo. Ahora creá el plan donde la vas a usar.</>;
    if (paso === 'materia-guardada') {
      accion = <Link href="/mallas/nueva" onNavigate={() => actualizar({ ...progreso, paso: 'crear' })}>Ir a Nueva malla</Link>;
    }
  } else if (lugar === 'crear' && paso === 'crear') {
    numero = 2;
    titulo = 'Creá la malla';
    indicacion = 'Completá el código y el nombre. Elegí la carrera y la modalidad, y presioná Crear malla.';
  } else if (lugar === 'editor' && mismoPlan && paso === 'incorporar') {
    numero = 3;
    titulo = 'Ubicá la materia en un período';
    indicacion = <>Buscá <strong>{progreso.materia?.codigo}</strong>, seleccionala, indicá el período y elegí Agregar materia.</>;
    if (asignacion) accion = <Link href={`/mallas/${malla}#editor-materia`}>Ir a Incorporar materia</Link>;
  } else if (lugar === 'editor' && mismoPlan && paso === 'correlatividades') {
    numero = 4;
    titulo = 'Elegí un prerrequisito si corresponde';
    indicacion = asignacion === progreso.asignacion
      ? 'Si el plan tiene otra materia que debe aprobarse antes, marcala en Correlatividades y guardá. También podés pasar al reporte.'
      : 'Abrí la materia recién incorporada. Para asignarle un prerrequisito, primero debe haber otra materia en la malla.';
    accion = <>
      {asignacion !== progreso.asignacion && <Link href={destino(progreso) ?? '#editor-materia'}>Abrir materia</Link>}
      <Link href={`/consulta/${malla}`} onNavigate={() => actualizar({ ...progreso, paso: 'reporte' })}>Continuar al reporte</Link>
    </>;
  } else if (lugar === 'editor' && mismoPlan && paso === 'reporte') {
    numero = 5;
    titulo = 'Consultá la malla';
    indicacion = 'Abrí el reporte para verificar el período y las correlatividades.';
    accion = <Link href={`/consulta/${malla}`}>Abrir reporte</Link>;
  } else if (lugar === 'consulta' && mismoPlan && (paso === 'reporte' || paso === 'correlatividades')) {
    numero = 5;
    titulo = 'Revisá el reporte';
    indicacion = 'Buscá el período donde agregaste la materia. Podés descargar la versión actual con Descargar PDF.';
    accion = <button type="button" onClick={() => actualizar({ paso: 'final' })}>Terminar recorrido</button>;
  } else return null;

  return <aside className="recorrido-pista" aria-labelledby={tituloId}>
    <span className="recorrido-paso">Paso {numero} de 5</span>
    <h3 id={tituloId}>{titulo}</h3>
    <p>{indicacion}</p>
    <div className="recorrido-acciones">
      {accion}
      <button type="button" className="secondary" onClick={() => actualizar({ paso: 'omitido' })}>Omitir recorrido</button>
    </div>
  </aside>;
}
