'use client';

import { startTransition, useActionState, type ReactNode } from 'react';
import type { Registro } from '@/lib/catalogos';
import type { Malla, MateriaDeMalla } from '@/lib/mallas';
import type { EstadoFormulario } from '../datos-base/actions';
import { eliminarMalla, guardarCorrelatividades, guardarMalla, guardarMateriaDeMalla, quitarMateriaDeMalla } from './actions';

type Accion = (prev: EstadoFormulario, form: FormData) => Promise<EstadoFormulario>;
const inicial: EstadoFormulario = { estado: 'inicial', mensaje: '' };

function Formulario({ accion, titulo, children, reiniciar, confirmar }: {
  accion: Accion;
  titulo: string;
  children?: ReactNode;
  reiniciar?: boolean;
  confirmar?: string;
}) {
  const [estado, enviar, pendiente] = useActionState(async (prev: EstadoFormulario, { elemento, datos }: {
    elemento: HTMLFormElement;
    datos: FormData;
  }) => {
    const resultado = await accion(prev, datos);
    if (reiniciar && resultado.estado === 'exito') elemento.reset();
    return resultado;
  }, inicial);

  return <form className="catalog-form plan-form" onSubmit={event => {
    event.preventDefault();
    if (confirmar && !window.confirm(confirmar)) return;
    const formulario = event.currentTarget;
    const datos = new FormData(formulario);
    startTransition(() => enviar({ elemento: formulario, datos }));
  }}>
    <fieldset disabled={pendiente}>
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
  return <Formulario accion={guardarMalla.bind(null, malla?.id ?? null)} titulo={malla ? 'Guardar cambios' : 'Crear malla'}>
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

export function AgregarMateria({ malla, materias }: { malla: number; materias: Registro[] }) {
  return <Formulario accion={guardarMateriaDeMalla.bind(null, malla, null)} titulo="Agregar materia" reiniciar>
    <label className="field">Materia del catálogo
      <select name="materia_id" defaultValue="" required>
        <option value="">Seleccioná una materia</option>
        {materias.map(materia => <option value={materia.id} key={materia.id}>{materia.codigo} · {materia.nombre}</option>)}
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
  return <div className="plan-editor-sections">
    <Formulario accion={guardarMateriaDeMalla.bind(null, malla, materia.id)} titulo="Guardar período">
      <label className="field">Período
        <input name="periodo" type="number" min={1} max={2147483647} step={1} defaultValue={materia.periodo} required />
      </label>
    </Formulario>
    <div className="plan-editor-group">
      <h3>Correlatividades</h3>
      {opciones.length === 0 ? <p className="empty">Agregá otra materia a la malla para definir un prerrequisito.</p> :
        <Formulario accion={guardarCorrelatividades.bind(null, malla, materia.id)} titulo="Guardar correlatividades">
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
