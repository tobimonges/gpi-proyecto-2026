'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';
import { catalogos, rutaCatalogo, type Catalogo } from '@/lib/catalogos';

const modulos = [
  { ruta: '/', nombre: 'Menú principal', icono: 'inicio' },
  { ruta: '/datos-base', nombre: 'Datos Base', icono: 'module' },
  { ruta: '/mallas', nombre: 'Mallas Curriculares', icono: 'mallas' },
  { ruta: '/consulta', nombre: 'Consulta y Reportes', icono: 'reportes' },
];

type Destino = { ruta: string; nombre: string; icono: string };

function Identidad() {
  return <Link className="brand" href="/">
    <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
    <span>Gestión de Mallas Curriculares</span>
  </Link>;
}

function Enlaces({ cerrar }: { cerrar?: () => void }) {
  const pagina = usePathname();
  const enlace = ({ ruta, nombre, icono }: Destino) => {
    const actual = pagina === ruta;
    const seccion = !actual && ruta !== '/' && pagina.startsWith(ruta + '/');
    return <li key={ruta}>
      <Link href={ruta} onNavigate={cerrar} aria-current={actual ? 'page' : undefined}
        data-seccion={seccion ? 'activa' : undefined}>
        <span className={`catalog-icon icon-${icono}`} aria-hidden="true"><i /><i /><i /><i /></span>
        <span>{nombre}</span>
      </Link>
    </li>;
  };
  return <nav className="app-navigation" aria-label="Navegación principal">
    <ul>{modulos.map(enlace)}</ul>
    <p className="nav-grupo">Catálogos</p>
    <ul>{(Object.keys(catalogos) as Catalogo[]).map(catalogo =>
      enlace({ ruta: rutaCatalogo(catalogo), nombre: catalogos[catalogo].titulo, icono: catalogo })
    )}</ul>
  </nav>;
}

export function BarraNavegacion() {
  const menu = useRef<HTMLDialogElement>(null);
  return <>
    <aside className="app-sidebar">
      <Identidad />
      <Enlaces />
      <div className="team">Grupo Alpha · UAA</div>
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
      </div>
    </dialog>
  </>;
}
