import type { Metadata } from 'next';
import { BarraNavegacion } from './navegacion';
import { iniciarTema } from './inicio-tema';
import { ProveedorRecorrido } from './recorrido';
import './globals.css';

export const metadata: Metadata = { title: 'Gestión de Mallas Curriculares', description: 'Sistema académico del Grupo Alpha.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: iniciarTema }} /></head>
    <body><ProveedorRecorrido>
    <a className="saltar-navegacion" href="#contenido">Ir al contenido</a>
    <div className="app-shell">
      <BarraNavegacion />
      <div id="contenido" className="app-content" tabIndex={-1}>{children}</div>
    </div>
  </ProveedorRecorrido></body></html>;
}
