import Link from 'next/link';
import { listarRegistros } from '@/lib/db';
import { Ayuda } from '../../ayuda';
import { PistaRecorrido } from '../../recorrido';
import { FichaMalla } from '../formularios';

export const dynamic = 'force-dynamic';

export default async function NuevaMalla() {
  const [carreras, modalidades] = await Promise.all([listarRegistros('carreras'), listarRegistros('modalidades')]);
  return <main className="plans">
    <nav className="breadcrumbs" aria-label="Ubicación"><Link href="/mallas">← Mallas Curriculares</Link></nav>
    <header className="plans-header">
      <div><h1>Nueva malla</h1><p>Identificá el plan antes de incorporar sus materias.</p></div>
      <Ayuda titulo="Manual de usuario · Nueva malla">
        <p>Completá el código y el nombre. Elegí la carrera y la modalidad, y seleccioná Crear malla. La ficha se abrirá para que puedas agregar materias por período.</p>
      </Ayuda>
    </header>
    <section className="panel new-plan-panel" aria-labelledby="datos-plan">
      <div className="section-heading"><h2 id="datos-plan">Datos del plan</h2></div>
      {carreras.length && modalidades.length ? <>
        <PistaRecorrido lugar="crear" />
        <FichaMalla carreras={carreras} modalidades={modalidades} />
      </> :
        <p className="empty">Para crear una malla necesitás cargar al menos una <Link href="/datos-base/carreras">carrera</Link> y una <Link href="/datos-base/modalidades">modalidad</Link>.</p>}
    </section>
  </main>;
}
