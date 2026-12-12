'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AccesoRecorrido } from './recorrido';

export function Ayuda({ titulo, children }: { titulo: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [lista, setLista] = useState(false);
  useEffect(() => {
    function abrirConTecla(event: KeyboardEvent) {
      if (event.key !== 'F1' || event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return;
      event.preventDefault();
      if (!dialog.current?.open) dialog.current?.showModal();
    }
    window.addEventListener('keydown', abrirConTecla);
    setLista(true);
    return () => window.removeEventListener('keydown', abrirConTecla);
  }, []);

  return <>
    <button type="button" className="secondary help-button" aria-keyshortcuts="F1" disabled={!lista}
      onClick={() => dialog.current?.showModal()}>Ayuda <kbd>F1</kbd></button>
    <dialog ref={dialog} aria-labelledby="titulo-ayuda">
      <h2 id="titulo-ayuda">{titulo}</h2>
      {children}
      <div className="recorrido-acciones">
        <AccesoRecorrido cerrar={() => dialog.current?.close()} />
        <form method="dialog"><button>Cerrar ayuda</button></form>
      </div>
    </dialog>
  </>;
}
