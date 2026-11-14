import { listarMaterias } from '@/lib/db';
import { MateriaForm } from './materia-form';

export const dynamic = 'force-dynamic';
export default async function Home() {
  let materias: Awaited<ReturnType<typeof listarMaterias>> = [];
  let error = false;
  try { materias = await listarMaterias(); } catch { error = true; }
  return <>
    <header className="topbar"><div className="brand">Gestión de Mallas Curriculares</div><span>Grupo Alpha · UAA</span></header>
    <main>
      <p className="eyebrow">DATOS BASE / MATERIAS</p>
      <h1>Catálogo de materias</h1>
      <p className="intro">Registrá las materias que después formarán parte de las mallas curriculares.</p>
      <aside className="notice">Prototipo académico. Los registros identificados como «ejemplo» son ficticios y no corresponden a una malla oficial.</aside>
      <div className="workspace">
        <section className="panel"><h2>Nueva materia</h2><p className="section-description">Completá ambos campos para incorporarla al catálogo.</p><MateriaForm /></section>
        <section className="panel catalogo"><div className="section-heading"><h2>Materias registradas</h2>{!error && <span className="count">{materias.length}</span>}</div>
          {error ? <p role="alert" className="message error">No se pudo consultar el catálogo. Comprobá que PostgreSQL esté en ejecución y que la base esté preparada.</p>
            : materias.length === 0 ? <p className="empty">Todavía no hay materias. Registrá la primera desde el formulario.</p>
            : <div className="table-scroll"><table><thead><tr><th scope="col">Código</th><th scope="col">Materia</th></tr></thead><tbody>
              {materias.map(m => <tr key={m.id}><td className="codigo">{m.codigo}</td><td>{m.nombre}</td></tr>)}
            </tbody></table></div>}
        </section>
      </div>
      <footer>Primer incremento · Registro y consulta de materias</footer>
    </main>
  </>;
}
