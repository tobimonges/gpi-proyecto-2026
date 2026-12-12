import Link from 'next/link';
import { notFound } from 'next/navigation';
import { idRegistro } from '@/lib/catalogos';
import { consultarPlan } from '@/lib/consulta';
import { Ayuda } from '../../ayuda';
import { PistaRecorrido } from '../../recorrido';

export const dynamic = 'force-dynamic';

export default async function VistaPlan({ params }: { params: Promise<{ id: string }> }) {
  const id = idRegistro((await params).id);
  if (id === null) notFound();
  const plan = await consultarPlan(id);
  if (!plan) notFound();
  const { malla, periodos, total } = plan;

  return <main className="plans report-plan">
    <nav className="breadcrumbs" aria-label="Ubicación"><Link href="/consulta">← Consulta y Reportes</Link></nav>
    <header className="plan-banner">
      <div>
        <p className="plan-identity"><span className="codigo">{malla.codigo_plan}</span><span>{malla.modalidad}</span></p>
        <h1>{malla.nombre}</h1><p>{malla.carrera}</p>
      </div>
      <div className="actions">
        <a className="plan-button plan-download" href={`/consulta/${id}/pdf`} download>Descargar PDF</a>
        <Ayuda titulo="Manual de usuario · Consulta de malla">
          <p>Elegí un período para ver sus materias. Debajo de cada materia se indican las correlatividades registradas. Descargar PDF genera el plan completo.</p>
          <p>Usá Editar malla para ajustar el plan en el módulo de gestión.</p>
        </Ayuda>
      </div>
    </header>
    <PistaRecorrido lugar="consulta" malla={id} />
    <div className="report-layout">
      {periodos.length > 0 && <aside className="panel report-index">
        <h2>Períodos</h2>
        <nav aria-label="Ir a un período">
          {periodos.map(({ numero }) => <a key={numero} href={`#periodo-${numero}`} aria-label={`Período ${numero}`}>{numero}</a>)}
        </nav>
        <p>{total} {total === 1 ? 'materia registrada' : 'materias registradas'}</p>
      </aside>}
      <section className="report-periods" aria-labelledby="materias-reporte">
        <div className="section-heading"><h2 id="materias-reporte">Materias por período</h2><Link href={`/mallas/${id}`}>Editar malla</Link></div>
        {total === 0 && <p className="empty">Esta malla todavía no tiene materias asignadas.</p>}
        {periodos.map(({ numero, materias }) => <section className="panel report-period" id={`periodo-${numero}`} key={numero} aria-labelledby={`titulo-periodo-${numero}`}>
          <header><h3 id={`titulo-periodo-${numero}`}>Período {numero}</h3><span className="count">{materias.length} {materias.length === 1 ? 'materia' : 'materias'}</span></header>
          <ul>
            {materias.map(({ codigo, nombre, correlatividades }) => <li key={codigo}>
              <span className="codigo">{codigo}</span>
              <div><strong>{nombre}</strong>
                {correlatividades.length > 0 && <small>Requiere {correlatividades.join(', ')}</small>}
              </div>
            </li>)}
          </ul>
        </section>)}
      </section>
    </div>
  </main>;
}
