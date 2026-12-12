import Link from 'next/link';
import { notFound } from 'next/navigation';
import { idRegistro } from '@/lib/catalogos';
import { listarRegistros } from '@/lib/db';
import { listarMateriasDeMalla, obtenerMalla, type MateriaDeMalla } from '@/lib/mallas';
import { Ayuda } from '../../ayuda';
import { PistaRecorrido } from '../../recorrido';
import { AgregarMateria, BorrarMalla, EditarMateria, FichaMalla } from '../formularios';

export const dynamic = 'force-dynamic';

export default async function DetalleMalla({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ materia?: string | string[]; ficha?: string }>;
}) {
  const [{ id: valor }, consulta] = await Promise.all([params, searchParams]);
  const id = idRegistro(valor);
  if (id === null) notFound();
  const malla = await obtenerMalla(id);
  if (!malla) notFound();
  const ruta = `/mallas/${id}`;
  const mostrarFicha = consulta.ficha === 'editar';
  const [asignadas, materias, carreras, modalidades] = await Promise.all([
    listarMateriasDeMalla(id), listarRegistros('materias'),
    mostrarFicha ? listarRegistros('carreras') : [],
    mostrarFicha ? listarRegistros('modalidades') : [],
  ]);

  const seleccion = asignadas.find(materia => materia.id === idRegistro(consulta.materia));
  const asignadasPorId = new Map(asignadas.map(materia => [materia.id, materia]));
  const usadas = new Set(asignadas.map(materia => materia.materia_id));
  const disponibles = materias.filter(materia => !usadas.has(materia.id));
  const periodos = new Map<number, MateriaDeMalla[]>();
  for (const materia of asignadas) {
    const grupo = periodos.get(materia.periodo) ?? [];
    grupo.push(materia);
    periodos.set(materia.periodo, grupo);
  }

  return <main className="plans">
    <nav className="breadcrumbs" aria-label="Ubicación"><Link href="/mallas">← Mallas Curriculares</Link></nav>
    <header className="plan-banner">
      <div>
        <p className="plan-identity"><span className="codigo">{malla.codigo_plan}</span><span>{malla.modalidad}</span></p>
        <h1>{malla.nombre}</h1>
        <p>{malla.carrera}</p>
      </div>
      <div className="actions">
        <Link className="plan-button plan-button-tonal" href={`/consulta/${id}`}>Ver reporte</Link>
        <Link className="plan-button plan-button-tonal" href={mostrarFicha ? ruta : `${ruta}?ficha=editar#ficha`}>
          {mostrarFicha ? 'Cerrar ficha' : 'Editar ficha'}
        </Link>
        <Ayuda titulo="Manual de usuario · Plan de estudios">
          <ol>
            <li>Usá Editar ficha para modificar nombre, código, carrera o modalidad.</li>
            <li>Incorporá una materia del catálogo y elegí su período.</li>
            <li>Abrí una materia del plan para moverla de período o elegir sus prerrequisitos. Guardá cada cambio.</li>
            <li>Para quitar una materia, retirale primero sus correlatividades. Para eliminar la malla, dejala sin materias.</li>
          </ol>
        </Ayuda>
      </div>
    </header>
    {mostrarFicha && <section className="panel plan-ficha" id="ficha" aria-labelledby="titulo-ficha">
      <div className="section-heading"><h2 id="titulo-ficha">Ficha de la malla</h2></div>
      <FichaMalla malla={malla} carreras={carreras} modalidades={modalidades} />
      <BorrarMalla malla={malla} />
    </section>}
    <div className={`plan-workspace${seleccion ? ' plan-materia-seleccionada' : ''}`}>
      <section className="plan-structure" aria-labelledby="estructura">
        <div className="section-heading">
          <h2 id="estructura">Materias por período</h2>
          <span className="count">{asignadas.length} {asignadas.length === 1 ? 'materia' : 'materias'}</span>
        </div>
        {asignadas.length === 0 ? <p className="empty">Todavía no hay materias en esta malla. Agregá la primera para iniciar el plan.</p> :
          [...periodos].map(([periodo, grupo]) => <section key={periodo} className="plan-period" aria-labelledby={`periodo-${periodo}`}>
            <h3 id={`periodo-${periodo}`}>Período {periodo}</h3>
            <ul>
              {grupo.map(materia => <li key={materia.id}>
                <Link href={`${ruta}?materia=${materia.id}#editor-materia`} className="plan-course" aria-current={seleccion?.id === materia.id ? 'true' : undefined}>
                  <span className="plan-course-copy">
                    <span className="codigo">{materia.codigo}</span>
                    <strong>{materia.nombre}</strong>
                    {materia.requisitos.length > 0 && <small>
                      Requiere {materia.requisitos.map(prerrequisito => asignadasPorId.get(prerrequisito)?.codigo).join(', ')}
                    </small>}
                  </span>
                  <span className="plan-course-arrow" aria-hidden="true">›</span>
                </Link>
              </li>)}
            </ul>
          </section>)}
      </section>
      <aside id="editor-materia" className="panel form-panel plan-editor" key={seleccion?.id ?? 'incorporar'}>
        <PistaRecorrido lugar="editor" malla={id} asignacion={seleccion?.id} />
        {seleccion ? <>
          <div className="plan-editor-heading">
            <div><span className="codigo">{seleccion.codigo}</span><h2>{seleccion.nombre}</h2></div>
            <Link className="edit-action" href={ruta}>Cerrar</Link>
          </div>
          <EditarMateria key={seleccion.id} malla={id} materia={seleccion} opciones={asignadas.filter(materia => materia.id !== seleccion.id)} />
        </> : <>
          <div className="section-heading"><h2>Incorporar materia</h2></div>
          {disponibles.length ? <AgregarMateria malla={id} materias={disponibles} /> :
            <p className="empty">{materias.length ? 'Todas las materias del catálogo ya están en esta malla.' : 'Cargá una materia para incorporarla al plan.'} <Link href="/datos-base/materias">Ir al catálogo</Link></p>}
        </>}
      </aside>
    </div>
  </main>;
}
