import Link from 'next/link';
import { listarMallas } from '@/lib/mallas';
import { Ayuda } from '../ayuda';

export const dynamic = 'force-dynamic';

export default async function Consulta({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q: criterio } = await searchParams;
  const q = typeof criterio === 'string' ? criterio.trim().slice(0, 150) : '';
  const mallas = await listarMallas(q);

  return <main className="plans">
    <nav className="breadcrumbs" aria-label="Ubicación"><Link href="/">Menú principal</Link></nav>
    <header className="plans-header">
      <div><h1>Consulta y Reportes</h1><p>Elegí un plan para consultar sus períodos y descargar la malla.</p></div>
      <Ayuda titulo="Manual de usuario · Consulta y Reportes">
        <p>Buscá por carrera, modalidad, código o nombre del plan. Abrí la malla para consultar las materias por período y exportar el resultado en PDF.</p>
      </Ayuda>
    </header>
    <section className="panel plan-list" aria-labelledby="planes-disponibles">
      <div className="section-heading"><h2 id="planes-disponibles">Planes de estudio</h2><span className="count">{mallas.length} {mallas.length === 1 ? 'malla' : 'mallas'}</span></div>
      <form className="search" action="/consulta">
        <label className="field">Buscar planes
          <input type="search" name="q" defaultValue={q} maxLength={150} placeholder="Carrera, modalidad, código o nombre" />
        </label>
        <button className="search-button">Buscar</button>
        {q && <Link href="/consulta">Limpiar</Link>}
      </form>
      {mallas.length ? <ul className="plan-rows">
        {mallas.map(malla => <li key={malla.id}>
          <Link className="plan-row" href={`/consulta/${malla.id}`}>
            <span className="codigo">{malla.codigo_plan}</span>
            <span className="plan-row-title"><strong>{malla.nombre}</strong><small>{malla.carrera} · {malla.modalidad}</small></span>
            <span className="plan-row-count">{malla.materias} {malla.materias === 1 ? 'materia' : 'materias'}</span>
            <span className="plan-row-arrow" aria-hidden="true">→</span>
          </Link>
        </li>)}
      </ul> : <p className="empty">{q ? 'No hay planes que coincidan con la búsqueda.' : <>Los planes creados en <Link href="/mallas">Mallas Curriculares</Link> aparecen acá.</>}</p>}
    </section>
  </main>;
}
