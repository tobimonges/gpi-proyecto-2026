import Link from 'next/link';
import { Ayuda } from './ayuda';

export default function Home() {
  return <main className="home">
    <section className="home-banner" aria-labelledby="menu-titulo">
      <div className="home-banner-copy">
        <h1 id="menu-titulo">Menú principal</h1>
        <p>Administrá los catálogos que dan forma a las mallas curriculares de la universidad.</p>
      </div>
      <Ayuda titulo="Manual de usuario · Menú principal">
        <p>Seleccioná Datos Base para consultar y mantener los catálogos utilizados en las mallas curriculares.</p>
      </Ayuda>
      <div className="malla-ilustracion" aria-hidden="true">
        <div className="malla-columna"><i /><i /><i /></div>
        <div className="malla-columna"><i /><i /><i /></div>
        <div className="malla-columna"><i /><i /><i /></div>
      </div>
    </section>
    <nav aria-label="Módulos del sistema" className="menu">
      <Link className="panel menu-link module-link" href="/datos-base">
        <span className="catalog-icon icon-module" aria-hidden="true"><i /><i /><i /><i /></span>
        <div>
          <h2>Datos Base</h2>
          <p>Facultades, modalidades, carreras y materias.</p>
        </div>
        <span className="menu-arrow" aria-hidden="true">→</span>
      </Link>
    </nav>
  </main>;
}
