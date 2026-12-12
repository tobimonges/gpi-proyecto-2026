import type { Metadata } from 'next';
import { BarraNavegacion } from './navegacion';
import './globals.css';

export const metadata: Metadata = { title: 'Gestión de Mallas Curriculares', description: 'Sistema académico del Grupo Alpha.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>
    <a className="saltar-navegacion" href="#contenido">Ir al contenido</a>
    <div className="app-shell">
      <BarraNavegacion />
      <div id="contenido" className="app-content" tabIndex={-1}>{children}</div>
    </div>
  </body></html>;
}
