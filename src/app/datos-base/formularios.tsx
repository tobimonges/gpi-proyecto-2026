'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useActionState, useState } from 'react';
import { catalogos, rutaCatalogo, type Catalogo, type Registro } from '@/lib/catalogos';
import { eliminarRegistro, guardarRegistro, type EstadoFormulario } from './actions';
import { useRecorrido } from '../recorrido';

const inicial: EstadoFormulario = { estado: 'inicial', mensaje: '' };

function Mensaje({ estado }: { estado: EstadoFormulario }) {
  if (!estado.mensaje) return null;
  return <p role={estado.estado === 'error' ? 'alert' : 'status'} className={`message ${estado.estado}`}>
    {estado.mensaje}
  </p>;
}

export function RegistroForm({ catalogo, registro, facultades }: {
  catalogo: Catalogo;
  registro?: Registro;
  facultades: Registro[];
}) {
  const { singular } = catalogos[catalogo];
  const router = useRouter();
  const { actualizar } = useRecorrido();
  const [codigo, setCodigo] = useState(registro?.codigo ?? '');
  const [nombre, setNombre] = useState(registro?.nombre ?? '');
  const [facultad, setFacultad] = useState(String(registro?.facultad_id ?? ''));
  const [estado, enviar, pendiente] = useActionState(async (prev: EstadoFormulario, form: FormData) => {
    const resultado = await guardarRegistro(catalogo, registro?.id ?? null, prev, form);
    if (resultado.estado === 'exito') {
      const id = resultado.id;
      if (catalogo === 'materias' && !registro && id) {
        actualizar(anterior => anterior?.paso === 'alta'
          ? { paso: 'materia-guardada', materia: { id, codigo: codigo.trim().toUpperCase() } }
          : anterior);
      }
      setCodigo(registro ? codigo.trim().toUpperCase() : '');
      setNombre(registro ? nombre.trim() : '');
      if (!registro) setFacultad('');
      router.refresh();
    }
    return resultado;
  }, inicial);
  const requiereFacultad = catalogo === 'carreras';
  const sinFacultades = requiereFacultad && facultades.length === 0;

  return <form action={enviar} className="catalog-form">
    <fieldset disabled={pendiente}>
      <div className="field">
        <label htmlFor="codigo">Código</label>
        <input id="codigo" name="codigo" aria-describedby="codigo-ayuda"
          required maxLength={30} value={codigo} onChange={e => setCodigo(e.target.value)} />
        <span className="hint" id="codigo-ayuda">Hasta 30 caracteres. Se guarda en mayúsculas.</span>
      </div>
      <div className="field">
        <label htmlFor="nombre">Nombre de la {singular}</label>
        <input id="nombre" name="nombre" required maxLength={150} value={nombre} onChange={e => setNombre(e.target.value)} />
      </div>
      {requiereFacultad && <div className="field">
        <label htmlFor="facultad_id">Facultad</label>
        <select id="facultad_id" name="facultad_id" required value={facultad} onChange={e => setFacultad(e.target.value)}>
          <option value="">Seleccioná una facultad</option>
          {facultades.map(f => <option key={f.id} value={f.id}>{f.codigo} · {f.nombre}</option>)}
        </select>
      </div>}
    </fieldset>
    {sinFacultades && <p className="hint">Registrá una <Link href={rutaCatalogo('facultades')}>facultad</Link> para cargar carreras.</p>}
    <div className="actions">
      <button type="submit" disabled={pendiente || sinFacultades}>
        {pendiente ? 'Guardando…' : registro ? 'Guardar cambios' : `Guardar ${singular}`}
      </button>
      {registro && <Link href={rutaCatalogo(catalogo)}>Volver al alta</Link>}
    </div>
    <Mensaje estado={estado} />
  </form>;
}

export function EliminarForm({ catalogo, registro }: { catalogo: Catalogo; registro: Registro }) {
  const router = useRouter();
  const [estado, enviar, pendiente] = useActionState(async (prev: EstadoFormulario, form: FormData) => {
    const resultado = await eliminarRegistro(catalogo, registro.id, prev, form);
    if (resultado.estado === 'exito') router.refresh();
    return resultado;
  }, inicial);
  return <form action={enviar}>
    <button type="button" className="danger" disabled={pendiente} aria-label={`Eliminar ${registro.codigo}`}
      onClick={event => {
        if (window.confirm(`¿Eliminar «${registro.nombre}» (${registro.codigo})?`)) event.currentTarget.form?.requestSubmit();
      }}>
      {pendiente ? 'Eliminando…' : 'Eliminar'}
    </button>
    <Mensaje estado={estado} />
  </form>;
}
