import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = { title: 'Gestión de Mallas Curriculares', description: 'Sistema académico del Grupo Alpha.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>
    <header className="topbar">
      <Link className="brand" href="/">Gestión de Mallas Curriculares</Link>
      <span>Grupo Alpha · UAA</span>
    </header>
    {children}
  </body></html>;
}
