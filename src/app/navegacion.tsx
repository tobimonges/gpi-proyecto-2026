'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { catalogos, rutaCatalogo, type Catalogo } from '@/lib/catalogos';
import { SelectorTema, useTema } from './tema';

type Destino = { ruta: string; nombre: string; icono: string };

function Icono({ nombre }: { nombre: string }) {
  return <span className={`catalog-icon icon-${nombre}`} aria-hidden="true"><i /><i /><i /><i /></span>;
}

function Identidad() {
  return <Link className="brand" href="/">
    <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
    <span>Gestión de Mallas Curriculares</span>
  </Link>;
}

function Seccion({ nombre, icono, activa, abrir, children }: {
  nombre: string;
  icono: string;
  activa: boolean;
  abrir: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const pagina = usePathname();
  const [abierta, setAbierta] = useState(abrir);
  useEffect(() => { if (abrir) setAbierta(true); }, [abrir, pagina]);

  return <li className="nav-seccion">
    <button type="button" className="nav-toggle" aria-expanded={abierta} aria-controls={id}
      data-seccion={activa ? 'activa' : undefined} onClick={() => setAbierta(valor => !valor)}>
      <Icono nombre={icono} />
      <span>{nombre}</span>
      <span className="nav-flecha" aria-hidden="true" />
    </button>
    <ul id={id} className="nav-sublista" hidden={!abierta}>{children}</ul>
  </li>;
}

function Enlaces({ cerrar }: { cerrar?: () => void }) {
  const pagina = usePathname();
  const datosActivos = pagina === '/datos-base' || pagina.startsWith('/datos-base/');
  const mallasActivas = pagina === '/mallas' || pagina.startsWith('/mallas/');
  function enlace({ ruta, nombre, icono }: Destino, seccion = false) {
    const actual = pagina === ruta;
    return <li key={ruta}>
      <Link href={ruta} onNavigate={cerrar} aria-current={actual ? 'page' : undefined}
        data-seccion={seccion && !actual ? 'activa' : undefined}>
        <Icono nombre={icono} />
        <span>{nombre}</span>
      </Link>
    </li>;
  }
  return <nav className="app-navigation" aria-label="Navegación principal">
    <ul>
      {enlace({ ruta: '/', nombre: 'Menú principal', icono: 'inicio' })}
      <Seccion nombre="Datos Base" icono="module" activa={datosActivos} abrir={datosActivos || pagina === '/'}>
        {enlace({ ruta: '/datos-base', nombre: 'Ver catálogos', icono: 'listado' })}
        {(Object.keys(catalogos) as Catalogo[]).map(catalogo =>
          enlace({ ruta: rutaCatalogo(catalogo), nombre: catalogos[catalogo].titulo, icono: catalogo })
        )}
      </Seccion>
      <Seccion nombre="Mallas Curriculares" icono="mallas" activa={mallasActivas} abrir={mallasActivas}>
        {enlace({ ruta: '/mallas', nombre: 'Ver mallas', icono: 'mallas' }, mallasActivas && pagina !== '/mallas/nueva')}
        {enlace({ ruta: '/mallas/nueva', nombre: 'Nueva malla', icono: 'nueva' })}
      </Seccion>
      {enlace({ ruta: '/consulta', nombre: 'Consulta y Reportes', icono: 'reportes' }, pagina.startsWith('/consulta/'))}
    </ul>
  </nav>;
}

export function BarraNavegacion() {
  const menu = useRef<HTMLDialogElement>(null);
  const tema = useTema();
  return <>
    <aside className="app-sidebar">
      <Identidad />
      <Enlaces />
      <div className="app-sidebar-footer">
        <SelectorTema {...tema} />
        <div className="team">Grupo Alpha · UAA</div>
      </div>
    </aside>
    <header className="topbar compact-topbar">
      <Identidad />
      <button type="button" className="secondary app-menu-toggle" aria-haspopup="dialog"
        onClick={() => menu.current?.showModal()}>
        <span aria-hidden="true" className="menu-lines" /> Menú
      </button>
    </header>
    <dialog className="app-menu-dialog" ref={menu} aria-labelledby="titulo-navegacion"
      onClick={event => { if (event.target === event.currentTarget) menu.current?.close(); }}>
      <div className="app-menu-inner">
        <div className="app-menu-heading">
          <h2 id="titulo-navegacion">Navegación</h2>
          <form method="dialog"><button className="secondary" aria-label="Cerrar menú">Cerrar</button></form>
        </div>
        <Enlaces cerrar={() => menu.current?.close()} />
        <SelectorTema {...tema} />
      </div>
    </dialog>
  </>;
}
