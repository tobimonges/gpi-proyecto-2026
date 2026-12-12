import Link from 'next/link';
import { Ayuda } from './ayuda';
import { InvitacionRecorrido } from './recorrido';

export default function Home() {
  return <main className="home">
    <section className="home-banner" aria-labelledby="menu-titulo">
      <div className="home-banner-copy">
        <h1 id="menu-titulo">Menú principal</h1>
        <p>Administrá catálogos académicos, organizá planes de estudio y exportá sus mallas.</p>
      </div>
      <Ayuda titulo="Manual de usuario · Menú principal">
        <p>Entrá en Datos Base para mantener los catálogos o en Mallas Curriculares para organizar materias por período y definir correlatividades.</p>
        <p>En Consulta y Reportes podés visualizar un plan y descargarlo en PDF.</p>
      </Ayuda>
      <div className="malla-ilustracion" aria-hidden="true">
        <div className="malla-columna"><i /><i /><i /></div>
        <div className="malla-columna"><i /><i /><i /></div>
        <div className="malla-columna"><i /><i /><i /></div>
      </div>
    </section>
    <InvitacionRecorrido />
    <nav aria-label="Módulos del sistema" className="menu home-modules">
      <Link className="panel menu-link module-link" href="/datos-base">
        <span className="catalog-icon icon-module" aria-hidden="true"><i /><i /><i /><i /></span>
        <div>
          <h2>Datos Base</h2>
          <p>Facultades, modalidades, carreras y materias.</p>
        </div>
        <span className="menu-arrow" aria-hidden="true">→</span>
      </Link>
      <Link className="panel menu-link module-link" href="/mallas">
        <span className="catalog-icon icon-mallas" aria-hidden="true"><i /><i /><i /><i /></span>
        <div>
          <h2>Mallas Curriculares</h2>
          <p>Planes, períodos y correlatividades.</p>
        </div>
        <span className="menu-arrow" aria-hidden="true">→</span>
      </Link>
      <Link className="panel menu-link module-link" href="/consulta">
        <span className="catalog-icon icon-reportes" aria-hidden="true"><i /><i /><i /></span>
        <div>
          <h2>Consulta y Reportes</h2>
          <p>Vista por período y exportación a PDF.</p>
        </div>
        <span className="menu-arrow" aria-hidden="true">→</span>
      </Link>
    </nav>
  </main>;
}
