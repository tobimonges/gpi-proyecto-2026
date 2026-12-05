import Link from 'next/link';
import { listarMallas } from '@/lib/mallas';
import { Ayuda } from '../ayuda';

export const dynamic = 'force-dynamic';

export default async function Mallas({ searchParams }: {
  searchParams: Promise<{ q?: string | string[]; eliminada?: string }>;
}) {
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 150) : '';
  const registros = await listarMallas(q);

  return <main className="plans">
    <nav className="breadcrumbs" aria-label="Ubicación"><Link href="/">Menú principal</Link></nav>
    <header className="plans-header">
      <div>
        <h1>Mallas Curriculares</h1>
        <p>Administrá los planes de estudio por carrera y modalidad.</p>
      </div>
      <div className="actions">
        <Ayuda titulo="Manual de usuario · Mallas Curriculares">
          <p>Buscá una malla por su código, nombre, carrera o modalidad. Abrí su nombre para editar la ficha, organizar materias por período o gestionar correlatividades.</p>
          <p>En Nueva malla podés registrar un plan a partir de los catálogos de carrera y modalidad.</p>
        </Ayuda>
        <Link className="plan-button" href="/mallas/nueva"><span aria-hidden="true">+</span> Nueva malla</Link>
      </div>
    </header>
    {params.eliminada === '1' && <p className="message exito" role="status">Malla eliminada.</p>}
    <section className="panel plan-list" aria-labelledby="lista-mallas">
      <div className="section-heading">
        <h2 id="lista-mallas">Planes de estudio</h2>
        <span className="count">{registros.length} {registros.length === 1 ? 'malla' : 'mallas'}</span>
      </div>
      <form className="search" action="/mallas">
        <label className="field">Buscar mallas
          <input name="q" type="search" maxLength={150} defaultValue={q} placeholder="Código, nombre, carrera o modalidad" />
        </label>
        <button type="submit" className="search-button">Buscar</button>
        {q && <Link href="/mallas">Limpiar</Link>}
      </form>
      {registros.length === 0 ?
        <p className="empty">{q ? 'No hay mallas que coincidan con la búsqueda.' : 'Todavía no hay planes registrados. Usá Nueva malla para cargar el primero.'}</p> :
        <ul className="plan-rows">
          {registros.map(malla => <li key={malla.id}>
            <Link className="plan-row" href={`/mallas/${malla.id}`}>
              <span className="codigo">{malla.codigo_plan}</span>
              <span className="plan-row-title"><strong>{malla.nombre}</strong><small>{malla.carrera} · {malla.modalidad}</small></span>
              <span className="plan-row-count">{malla.materias} {malla.materias === 1 ? 'materia' : 'materias'}</span>
              <span className="plan-row-arrow" aria-hidden="true">→</span>
            </Link>
          </li>)}
        </ul>}
    </section>
  </main>;
}
