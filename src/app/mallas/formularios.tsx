'use client';

import { useRouter } from 'next/navigation';
import { startTransition, useActionState, useRef, useState, type ReactNode } from 'react';
import type { Registro } from '@/lib/catalogos';
import type { Malla, MateriaDeMalla } from '@/lib/mallas';
import type { EstadoFormulario } from '../datos-base/actions';
import { useRecorrido } from '../recorrido';
import { eliminarMalla, guardarCorrelatividades, guardarMalla, guardarMateriaDeMalla, quitarMateriaDeMalla } from './actions';

type Accion = (prev: EstadoFormulario, form: FormData) => Promise<EstadoFormulario>;
const inicial: EstadoFormulario = { estado: 'inicial', mensaje: '' };

function Formulario({ accion, titulo, children, reiniciar, confirmar, alGuardar, redirecciona }: {
  accion: Accion;
  titulo: string;
  children?: ReactNode;
  reiniciar?: boolean;
  confirmar?: string;
  alGuardar?: (resultado: EstadoFormulario, datos: FormData) => void;
  redirecciona?: boolean;
}) {
  const [estado, enviar, pendiente] = useActionState(async (prev: EstadoFormulario, { elemento, datos }: {
    elemento: HTMLFormElement;
    datos: FormData;
  }) => {
    const resultado = await accion(prev, datos);
    if (resultado.estado === 'exito') {
      if (reiniciar) elemento.reset();
      alGuardar?.(resultado, datos);
    }
    return resultado;
  }, inicial);

  return <form className="catalog-form plan-form" onSubmit={event => {
    event.preventDefault();
    if (confirmar && !window.confirm(confirmar)) return;
    const formulario = event.currentTarget;
    const datos = new FormData(formulario);
    startTransition(() => enviar({ elemento: formulario, datos }));
  }}>
    <fieldset disabled={pendiente || (redirecciona && estado.estado === 'exito')}>
      {children}
      <button type="submit" className={confirmar ? 'secondary plan-delete' : undefined}>
        {pendiente ? 'Procesando…' : titulo}
      </button>
    </fieldset>
    {estado.mensaje && <p className={`message ${estado.estado}`} role={estado.estado === 'error' ? 'alert' : 'status'}>{estado.mensaje}</p>}
  </form>;
}

export function FichaMalla({ carreras, modalidades, malla }: {
  carreras: Registro[];
  modalidades: Registro[];
  malla?: Malla;
}) {
  const router = useRouter();
  const { progreso, actualizar } = useRecorrido();
  const enRecorrido = !malla && progreso?.paso === 'crear';
  return <Formulario accion={guardarMalla.bind(null, malla?.id ?? null)} titulo={malla ? 'Guardar cambios' : 'Crear malla'}
    redirecciona={!malla} alGuardar={({ id }) => {
      if (!enRecorrido || id === undefined) return;
      actualizar(anterior => anterior?.paso === 'crear'
        ? { ...anterior, paso: 'incorporar', malla: id }
        : anterior);
      router.push(`/mallas/${id}#editor-materia`);
    }}>
    {enRecorrido && <input type="hidden" name="recorrido" value="si" />}
    <div className="plan-fields">
      <label className="field">Código del plan
        <input name="codigo_plan" placeholder="Ej. INF-2026" defaultValue={malla?.codigo_plan} maxLength={30} required />
      </label>
      <label className="field">Nombre de la malla
        <input name="nombre" defaultValue={malla?.nombre} maxLength={150} required />
      </label>
      <label className="field">Carrera
        <select name="carrera_id" defaultValue={malla?.carrera_id ?? ''} required>
          <option value="">Seleccioná una carrera</option>
          {carreras.map(carrera => <option value={carrera.id} key={carrera.id}>{carrera.codigo} · {carrera.nombre}</option>)}
        </select>
      </label>
      <label className="field">Modalidad
        <select name="modalidad_id" defaultValue={malla?.modalidad_id ?? ''} required>
          <option value="">Seleccioná una modalidad</option>
          {modalidades.map(modalidad => <option value={modalidad.id} key={modalidad.id}>{modalidad.nombre}</option>)}
        </select>
      </label>
    </div>
  </Formulario>;
}

export function BorrarMalla({ malla }: { malla: Malla }) {
  return <Formulario accion={eliminarMalla.bind(null, malla.id)} titulo="Eliminar malla"
    confirmar={`¿Eliminar la malla «${malla.nombre}»?`} />;
}

function normalizarBusqueda(texto: string) {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

export function AgregarMateria({ malla, materias }: { malla: number; materias: Registro[] }) {
  const { actualizar } = useRecorrido();
  const [busqueda, setBusqueda] = useState('');
  const selector = useRef<HTMLSelectElement>(null);
  const texto = normalizarBusqueda(busqueda);
  const opciones = texto ? materias.filter(materia =>
    normalizarBusqueda(`${materia.codigo} ${materia.nombre}`).includes(texto)
  ) : materias;
  return <Formulario accion={guardarMateriaDeMalla.bind(null, malla, null)} titulo="Agregar materia" reiniciar
    alGuardar={({ id }, datos) => {
      setBusqueda('');
      const elegida = Number(datos.get('materia_id'));
      if (id === undefined) return;
      actualizar(anterior => anterior?.paso === 'incorporar' && anterior.malla === malla && anterior.materia?.id === elegida
        ? { ...anterior, paso: 'correlatividades', asignacion: id }
        : anterior);
    }}>
    <div className="buscador-materia">
      <label className="field">Buscar materia
        <input type="search" value={busqueda} maxLength={150} placeholder="Código o nombre" onChange={event => {
          const buscada = normalizarBusqueda(event.target.value);
          const elegida = materias.find(materia => String(materia.id) === selector.current?.value);
          if (elegida && !normalizarBusqueda(`${elegida.codigo} ${elegida.nombre}`).includes(buscada) && selector.current) {
            selector.current.value = '';
          }
          setBusqueda(event.target.value);
        }} onKeyDown={event => {
          if (event.key === 'Enter') {
            event.preventDefault();
            selector.current?.focus();
          }
        }} />
      </label>
      {texto && <p className="hint" role="status">{opciones.length
        ? `${opciones.length} ${opciones.length === 1 ? 'materia encontrada' : 'materias encontradas'}`
        : 'Sin coincidencias en las materias disponibles.'}</p>}
    </div>
    <label className="field">Materia del catálogo
      <select ref={selector} name="materia_id" defaultValue="" required>
        <option value="">Seleccioná una materia</option>
        {opciones.map(materia => <option value={materia.id} key={materia.id}>{materia.codigo} · {materia.nombre}</option>)}
      </select>
    </label>
    <label className="field">Período
      <input name="periodo" type="number" defaultValue={1} min={1} max={2147483647} step={1} required />
    </label>
  </Formulario>;
}

export function EditarMateria({ malla, materia, opciones }: {
  malla: number;
  materia: MateriaDeMalla;
  opciones: MateriaDeMalla[];
}) {
  const { actualizar } = useRecorrido();
  return <div className="plan-editor-sections">
    <Formulario accion={guardarMateriaDeMalla.bind(null, malla, materia.id)} titulo="Guardar período">
      <label className="field">Período
        <input name="periodo" type="number" min={1} max={2147483647} step={1} defaultValue={materia.periodo} required />
      </label>
    </Formulario>
    <div className="plan-editor-group">
      <h3>Correlatividades</h3>
      {opciones.length === 0 ? <p className="empty">Agregá otra materia a la malla para definir un prerrequisito.</p> :
        <Formulario accion={guardarCorrelatividades.bind(null, malla, materia.id)} titulo="Guardar correlatividades"
          alGuardar={() => actualizar(anterior =>
            anterior?.paso === 'correlatividades' && anterior.malla === malla && anterior.asignacion === materia.id
              ? { ...anterior, paso: 'reporte' }
              : anterior
          )}>
          <p className="hint" id="correlatividades-ayuda">Marcá las materias que se deben aprobar antes.</p>
          <div className="plan-checks" role="group" aria-label="Prerrequisitos" aria-describedby="correlatividades-ayuda">
            {opciones.map(opcion => <label className="plan-check" key={opcion.id}>
              <input type="checkbox" name="requisito" value={opcion.id} defaultChecked={materia.requisitos.includes(opcion.id)} />
              <span><strong>{opcion.nombre}</strong><small>{opcion.codigo} · Período {opcion.periodo}</small></span>
            </label>)}
          </div>
        </Formulario>}
    </div>
    <Formulario accion={quitarMateriaDeMalla.bind(null, malla, materia.id)} titulo="Quitar de la malla"
      confirmar={`¿Quitar «${materia.nombre}» de esta malla? La materia seguirá disponible en Datos Base.`} />
  </div>;
}
