import Link from 'next/link';
import { notFound } from 'next/navigation';
import { catalogos, esCatalogo, idRegistro, rutaCatalogo, type Catalogo, type Registro } from '@/lib/catalogos';
import { buscarRegistros, listarRegistros, obtenerRegistro, registrosPorPagina } from '@/lib/db';
import { Ayuda } from '../../ayuda';
import { PistaRecorrido } from '../../recorrido';
import { EliminarForm, RegistroForm } from '../formularios';

export const dynamic = 'force-dynamic';

export default async function CatalogoPage({ params, searchParams }: {
  params: Promise<{ catalogo: string }>;
  searchParams: Promise<{ q?: string | string[]; editar?: string | string[]; pagina?: string | string[] }>;
}) {
  const { catalogo } = await params;
  if (!esCatalogo(catalogo)) notFound();
  const { q, editar, pagina: paginaSolicitada } = await searchParams;
  const solicitada = idRegistro(paginaSolicitada) ?? 1;
  const filtro = typeof q === 'string' ? q.trim().replaceAll('\0', '').slice(0, 150) : '';
  const editarId = idRegistro(editar);
  const ruta = rutaCatalogo(catalogo);
  const { singular, titulo } = catalogos[catalogo];
  const esCarrera = catalogo === 'carreras';
  let listado = { registros: [] as Registro[], total: 0, pagina: 1 };
  let facultades: Registro[] = [];
  let registro: Registro | undefined;
  let error = false;
  try {
    [listado, facultades, registro] = await Promise.all([
      buscarRegistros(catalogo, filtro, solicitada),
      esCarrera ? listarRegistros('facultades') : [],
      editarId ? obtenerRegistro(catalogo, editarId) : undefined,
    ]);
  } catch {
    error = true;
  }
  const { registros, total, pagina } = listado;
  const paginas = Math.ceil(total / registrosPorPagina);
  function enlace(paginaDestino: number, id?: number) {
    const query = new URLSearchParams({ ...(filtro ? { q: filtro } : {}) });
    if (paginaDestino > 1) query.set('pagina', String(paginaDestino));
    if (id) query.set('editar', String(id));
    const parametros = query.toString();
    return `${ruta}${parametros ? `?${parametros}` : ''}${id ? '#ficha' : ''}`;
  }

  return <main className="catalog-page">
    <nav className="breadcrumbs" aria-label="Ubicación">
      <Link href="/">Menú principal</Link><span aria-hidden="true">/</span><Link href="/datos-base">Datos Base</Link>
    </nav>
    <div className="page-heading catalog-heading">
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
    <nav aria-label="Cambiar de catálogo" className="catalog-nav">
      {(Object.keys(catalogos) as Catalogo[]).map(item =>
        <Link key={item} href={rutaCatalogo(item)} aria-current={item === catalogo ? 'page' : undefined}>
          {catalogos[item].titulo}
        </Link>
      )}
    </nav>
    {error ? <p role="alert" className="message error">No se pudo consultar el catálogo. Comprobá que PostgreSQL esté en ejecución y que la base esté preparada.</p>
      : <div className="workspace">
        <section className="panel records-panel" aria-labelledby="listado-titulo">
          <div className="section-heading records-heading">
            <h2 id="listado-titulo">{titulo} registradas</h2>
            <span className="count">{total} {total === 1 ? 'registro' : 'registros'}</span>
            {!registro && <a className="new-record-link" href="#ficha">Nueva {singular}</a>}
          </div>
          <form action={ruta} className="search">
            <div className="field">
              <label htmlFor="q">Buscar por código o nombre</label>
              <input key={filtro} id="q" name="q" defaultValue={filtro} maxLength={150} placeholder="Código o nombre" />
            </div>
            <button type="submit" className="search-button">Buscar</button>
            {filtro && <Link href={ruta}>Limpiar</Link>}
          </form>
          {registros.length === 0 ? <p className="empty">{filtro ? 'No se encontraron coincidencias.' : 'Todavía no hay registros.'}</p>
            : <div className="table-scroll"><table className={esCarrera ? 'tabla-carreras' : undefined}>
              <thead><tr>
                <th scope="col">Código</th><th scope="col">Nombre</th>
                {esCarrera && <th scope="col">Facultad</th>}
                <th scope="col">Acciones</th>
              </tr></thead>
              <tbody>{registros.map(item => <tr key={item.id}>
                <td><span className="codigo">{item.codigo}</span></td><td className="registro-nombre">{item.nombre}</td>
                {esCarrera && <td>{item.facultad}</td>}
                <td><div className="row-actions">
                  <Link className="edit-action" href={enlace(pagina, item.id)} aria-label={`Editar ${item.codigo}`}>Editar</Link>
                  <EliminarForm catalogo={catalogo} registro={item} />
                </div></td>
              </tr>)}</tbody>
            </table></div>}
          {paginas > 1 && <nav className="catalog-pages" aria-label="Páginas del catálogo">
            <span>Página {pagina} de {paginas}</span>
            <div>
              {pagina > 1 && <Link className="secondary" href={enlace(pagina - 1)}>Anterior</Link>}
              {pagina < paginas && <Link className="secondary" href={enlace(pagina + 1)}>Siguiente</Link>}
            </div>
          </nav>}
          {registros.some(item => item.codigo.startsWith('DEMO-')) &&
            <p className="records-note">Los códigos que comienzan con DEMO identifican datos ficticios.</p>}
        </section>
        <section id="ficha" className={`panel form-panel${registro ? ' form-panel-edit' : ''}`} aria-labelledby="ficha-titulo">
          <div className="section-heading">
            <h2 id="ficha-titulo">{registro ? `Editar ${singular}` : `Nueva ${singular}`}</h2>
          </div>
          {editar !== undefined && !registro && <p role="alert" className="message error">El registro solicitado ya no está disponible.</p>}
          {catalogo === 'materias' && !registro && <PistaRecorrido lugar="alta" />}
          <RegistroForm key={registro?.id ?? 'alta'} catalogo={catalogo} registro={registro} facultades={facultades} />
        </section>
      </div>}
  </main>;
}
