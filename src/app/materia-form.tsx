'use client';

import { useActionState } from 'react';
import { guardarMateria, type FormState } from './actions';

const initialState: FormState = { estado: 'inicial', mensaje: '' };
export function MateriaForm() {
  const [state, action, pending] = useActionState(guardarMateria, initialState);
  return <form action={action} className="materia-form">
    <div className="field">
      <label htmlFor="codigo">Código</label>
      <input id="codigo" name="codigo" required maxLength={30} placeholder="Ej.: INF-101" autoComplete="off" />
      <span className="hint">Hasta 30 caracteres. Se guardará en mayúsculas.</span>
    </div>
    <div className="field">
      <label htmlFor="nombre">Nombre de la materia</label>
      <input id="nombre" name="nombre" required maxLength={150} placeholder="Ej.: Introducción a la informática" autoComplete="off" />
    </div>
    <button type="submit" disabled={pending}>{pending ? 'Guardando…' : 'Guardar materia'}</button>
    {state.mensaje && <p role={state.estado === 'error' ? 'alert' : 'status'} className={`message ${state.estado}`}>{state.mensaje}</p>}
  </form>;
}
