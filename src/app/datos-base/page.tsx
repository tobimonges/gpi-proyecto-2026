import Link from 'next/link';
import { catalogos, rutaCatalogo, type Catalogo } from '@/lib/catalogos';
import { Ayuda } from '../ayuda';

const descripcion: Record<Catalogo, string> = {
  facultades: 'Unidades académicas a las que pertenecen las carreras.',
  modalidades: 'Formas en que se ofrecen los planes de estudio.',
  carreras: 'Programas académicos asociados a una facultad.',
  materias: 'Asignaturas que pueden incorporarse a una malla.',
};

export default function DatosBase() {
  return <main>
    <nav className="breadcrumbs" aria-label="Ubicación"><Link href="/">Menú principal</Link></nav>
    <div className="page-heading catalog-heading">
      <h1>Datos Base</h1>
      <Ayuda titulo="Manual de usuario · Datos Base">
        <p>Elegí el catálogo que querés consultar o modificar. Antes de registrar una carrera, cargá su facultad.</p>
        <p>Cada catálogo tiene su propia ayuda con F1.</p>
      </Ayuda>
    </div>
    <nav aria-label="Catálogos" className="menu catalog-menu">
      {(Object.keys(catalogos) as Catalogo[]).map(catalogo =>
        <Link key={catalogo} aria-label={catalogos[catalogo].titulo}
          className="panel menu-link catalog-menu-link" href={rutaCatalogo(catalogo)}>
          <span className={`catalog-icon icon-${catalogo}`} aria-hidden="true"><i /><i /><i /><i /></span>
          <h2>{catalogos[catalogo].titulo}</h2>
          <p>{descripcion[catalogo]}</p>
          <span className="menu-arrow" aria-hidden="true">→</span>
        </Link>
      )}
    </nav>
  </main>;
}
