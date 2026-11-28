import Link from 'next/link';
import { catalogos, rutaCatalogo, type Catalogo } from '@/lib/catalogos';
import { Ayuda } from '../ayuda';

export default function DatosBase() {
  return <main>
    <nav className="breadcrumbs" aria-label="Ubicación"><Link href="/">Menú principal</Link></nav>
    <div className="page-heading">
      <h1>Datos Base</h1>
      <Ayuda titulo="Manual de usuario · Datos Base">
        <p>Elegí el catálogo que querés consultar o modificar. Antes de registrar una carrera, cargá su facultad.</p>
        <p>Cada catálogo tiene su propia ayuda con F1.</p>
      </Ayuda>
    </div>
    <p className="intro">Mantené los catálogos utilizados para construir las mallas curriculares.</p>
    <nav aria-label="Catálogos" className="menu">
      {(Object.keys(catalogos) as Catalogo[]).map(catalogo =>
        <Link key={catalogo} className="panel menu-link" href={rutaCatalogo(catalogo)}>
          <h2>{catalogos[catalogo].titulo}</h2>
        </Link>
      )}
    </nav>
  </main>;
}
