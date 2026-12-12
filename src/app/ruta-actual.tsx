import Link from 'next/link';

const secciones = {
  datos: { href: '/datos-base', nombre: 'Datos Base' },
  mallas: { href: '/mallas', nombre: 'Mallas Curriculares' },
  consulta: { href: '/consulta', nombre: 'Consulta y Reportes' },
} as const;

export function RutaActual({ actual, seccion }: { actual: string; seccion?: keyof typeof secciones }) {
  const anterior = seccion && secciones[seccion];
  return <nav className="breadcrumbs" aria-label="Ubicación">
    <ol>
      <li><Link href="/">Menú principal</Link></li>
      {anterior && <li><Link href={anterior.href}>{anterior.nombre}</Link></li>}
      <li><span aria-current="page">{actual}</span></li>
    </ol>
  </nav>;
}
