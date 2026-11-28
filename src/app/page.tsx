import Link from 'next/link';
import { Ayuda } from './ayuda';

export default function Home() {
  return <main>
    <div className="page-heading">
      <h1>Menú principal</h1>
      <Ayuda titulo="Manual de usuario · Menú principal">
        <p>Seleccioná Datos Base para consultar y mantener los catálogos utilizados en las mallas curriculares.</p>
      </Ayuda>
    </div>
    <nav aria-label="Módulos del sistema" className="menu">
      <Link className="panel menu-link" href="/datos-base">
        <h2>Datos Base</h2>
        <p>Facultades, modalidades, carreras y materias.</p>
      </Link>
    </nav>
  </main>;
}
