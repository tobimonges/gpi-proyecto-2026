import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'Materias | Gestión de Mallas', description: 'Prototipo académico del Grupo Alpha.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}
