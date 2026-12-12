import { idRegistro } from '@/lib/catalogos';
import { consultarPlan } from '@/lib/consulta';
import { generarReporteMalla } from '@/lib/reporte-malla';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = idRegistro((await params).id);
  if (id === null) return new Response('Malla no encontrada.', { status: 404 });
  const plan = await consultarPlan(id);
  if (!plan) return new Response('Malla no encontrada.', { status: 404 });

  const bytes = await generarReporteMalla(plan);
  const codigo = plan.malla.codigo_plan.replace(/[^a-zA-Z0-9_-]/g, '-');
  return new Response(Uint8Array.from(bytes).buffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="malla-${codigo}.pdf"`,
      'Cache-Control': 'no-store',
    },
  });
}
