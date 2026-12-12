'use client';

import { useEffect, useState } from 'react';
import { clave, sistemaOscuro } from './inicio-tema';

type Tema = 'sistema' | 'claro' | 'oscuro';
export function useTema() {
  const [tema, setTema] = useState<Tema | null>(null);

  useEffect(() => {
    try {
      const guardado = localStorage.getItem(clave);
      setTema(guardado === 'claro' || guardado === 'oscuro' ? guardado : 'sistema');
    } catch { setTema('sistema'); }
  }, []);

  useEffect(() => {
    if (tema === null) return;
    const preferencia = matchMedia(sistemaOscuro);
    // El script de inicio aplica la preferencia antes de pintar la página.
    const aplicar = () => {
      document.documentElement.dataset.tema = tema === 'sistema'
        ? preferencia.matches ? 'oscuro' : 'claro'
        : tema;
    };
    aplicar();
    if (tema !== 'sistema') return;
    preferencia.addEventListener('change', aplicar);
    return () => preferencia.removeEventListener('change', aplicar);
  }, [tema]);

  function cambiar(valor: Tema) {
    setTema(valor);
    try { localStorage.setItem(clave, valor); } catch {}
  }

  return { tema, cambiar };
}

export function SelectorTema({ tema, cambiar }: ReturnType<typeof useTema>) {
  return <label className="selector-tema">
    <span>Apariencia</span>
    <span className="selector-tema-campo">
      <select disabled={tema === null} value={tema ?? 'sistema'} onChange={event => cambiar(event.target.value as Tema)}>
        <option value="sistema">Sistema</option>
        <option value="claro">Claro</option>
        <option value="oscuro">Oscuro</option>
      </select>
      <span className="selector-tema-flecha" aria-hidden="true" />
    </span>
  </label>;
}
