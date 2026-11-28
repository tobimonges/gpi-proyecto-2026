import Link from 'next/link';
import { notFound } from 'next/navigation';
import { catalogos, esCatalogo, idRegistro, rutaCatalogo, type Registro } from '@/lib/catalogos';
import { listarRegistros, obtenerRegistro } from '@/lib/db';
import { Ayuda } from '../../ayuda';
import { EliminarForm, RegistroForm } from '../formularios';

export const dynamic = 'force-dynamic';

export default async function CatalogoPage({ params, searchParams }: {
  params: Promise<{ catalogo: string }>;
  searchParams: Promise<{ q?: string | string[]; editar?: string | string[] }>;
}) {
  const { catalogo } = await params;
  if (!esCatalogo(catalogo)) notFound();
  const { q, editar } = await searchParams;
  const filtro = typeof q === 'string' ? q.trim().replaceAll('\0', '').slice(0, 150) : '';
  const editarId = idRegistro(editar);
  const ruta = rutaCatalogo(catalogo);
  const { singular, titulo } = catalogos[catalogo];
  const esCarrera = catalogo === 'carreras';
  let registros: Registro[] = [];
  let facultades: Registro[] = [];
  let registro: Registro | undefined;
  let error = false;
  try {
    [registros, facultades, registro] = await Promise.all([
      listarRegistros(catalogo, filtro),
      esCarrera ? listarRegistros('facultades') : [],
      editarId ? obtenerRegistro(catalogo, editarId) : undefined,
    ]);
  } catch {
    error = true;
  }
  const queryEditar = (id: number) => new URLSearchParams({ ...(filtro ? { q: filtro } : {}), editar: String(id) }).toString();

  return <main>
    <nav className="breadcrumbs" aria-label="Ubicación">
      <Link href="/">Menú principal</Link><span aria-hidden="true">/</span><Link href="/datos-base">Datos Base</Link>
    </nav>
    <div className="page-heading">
      <h1>Catálogo de {titulo.toLowerCase()}</h1>
      <Ayuda titulo={`Manual de usuario · ${titulo}`}>
        <ol>
          <li><strong>Alta.</strong> Ingresá el código y nombre de la {singular}{esCarrera && ' y elegí su facultad'}. Presioná Guardar {singular}.</li>
          <li><strong>Consulta.</strong> Buscá por código o nombre. Usá Limpiar para volver a ver todo el catálogo.</li>
          <li><strong>Modificación.</strong> Elegí Editar en la fila, completá los cambios y presioná Guardar cambios.</li>
          <li><strong>Eliminación.</strong> Elegí Eliminar y confirmá. Si el registro está en uso, la pantalla te avisa y conserva los datos.</li>
        </ol>
      </Ayuda>
    </div>
    <p className="intro">Los registros con código DEMO son datos ficticios de ejemplo.</p>
    {error ? <p role="alert" className="message error">No se pudo consultar el catálogo. Comprobá que PostgreSQL esté en ejecución y que la base esté preparada.</p>
      : <div className="workspace">
        <section className="panel">
          <h2>{registro ? `Editar ${singular}` : `Nueva ${singular}`}</h2>
          {editar !== undefined && !registro && <p role="alert" className="message error">El registro solicitado ya no está disponible.</p>}
          <p className="section-description">Completá los campos obligatorios.</p>
          <RegistroForm key={registro?.id ?? 'alta'} catalogo={catalogo} registro={registro} facultades={facultades} />
        </section>
        <section className="panel">
          <div className="section-heading"><h2>{titulo} registradas</h2><span className="count">{registros.length}</span></div>
          <form action={ruta} className="search">
            <div className="field">
              <label htmlFor="q">Buscar por código o nombre</label>
              <input key={filtro} id="q" name="q" defaultValue={filtro} maxLength={150} />
            </div>
            <button type="submit">Buscar</button>
            {filtro && <Link href={ruta}>Limpiar</Link>}
          </form>
          {registros.length === 0 ? <p className="empty">{filtro ? 'No se encontraron coincidencias.' : 'Todavía no hay registros.'}</p>
            : <div className="table-scroll"><table>
              <thead><tr>
                <th scope="col">Código</th><th scope="col">Nombre</th>
                {esCarrera && <th scope="col">Facultad</th>}
                <th scope="col">Acciones</th>
              </tr></thead>
              <tbody>{registros.map(item => <tr key={item.id}>
                <td className="codigo">{item.codigo}</td><td>{item.nombre}</td>
                {esCarrera && <td>{item.facultad}</td>}
                <td><div className="row-actions">
                  <Link href={`${ruta}?${queryEditar(item.id)}`} aria-label={`Editar ${item.codigo}`}>Editar</Link>
                  <EliminarForm catalogo={catalogo} registro={item} />
                </div></td>
              </tr>)}</tbody>
            </table></div>}
        </section>
      </div>}
  </main>;
}
