import { expect, test, type Page } from '@playwright/test';
import { existsSync } from 'node:fs';
import pg from 'pg';

async function verificarAyuda(page: Page, titulo: string) {
  const modulo = page.locator('main.plans');
  await expect(modulo.locator('dialog h2')).toHaveText(`Manual de usuario · ${titulo}`);
  const ayuda = modulo.getByRole('button', { name: 'Ayuda F1' });
  await expect(ayuda).toBeEnabled();
  await ayuda.press('F1');
  await expect(page.getByRole('dialog', { name: `Manual de usuario · ${titulo}` })).toBeVisible();
  await page.keyboard.press('Escape');
}

async function confirmar(page: Page, nombre: string) {
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: nombre, exact: true }).click();
}

test('Mallas Curriculares persiste el plan, sus períodos y correlatividades', async ({ page }) => {
  test.setTimeout(120000);
  page.setDefaultTimeout(10000);
  if (existsSync('.env')) process.loadEnvFile('.env');
  const cliente = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 });
  const codigo = `PW-MALLA-${Date.now()}`;
  const curso = (sufijo: string) => `${codigo}-${sufijo}`;
  let malla: number | undefined;
  await cliente.connect();
  try {
    const facultad = await cliente.query<{ id: number }>('INSERT INTO facultad(codigo,nombre) VALUES ($1,$2) RETURNING id', [codigo, 'Facultad de verificación']);
    const carrera = await cliente.query<{ id: number }>('INSERT INTO carrera(codigo,nombre,facultad_id) VALUES ($1,$2,$3) RETURNING id', [codigo, 'Ingeniería Informática de prueba', facultad.rows[0].id]);
    const modalidad = await cliente.query<{ id: number }>('INSERT INTO modalidad(codigo,nombre) VALUES ($1,$2) RETURNING id', [codigo, 'Presencial de prueba']);
    const materias = await cliente.query<{ id: number }>(
      'INSERT INTO materia(codigo,nombre) VALUES ($1,$2),($3,$4) RETURNING id',
      [curso('A'), 'Fundamentos de programación', curso('B'), 'Programación avanzada'],
    );

    await page.goto('/');
    await page.getByRole('navigation', { name: 'Módulos del sistema' }).getByRole('link', { name: /Mallas Curriculares/ }).click();
    await expect(page.getByRole('heading', { name: 'Mallas Curriculares', exact: true })).toBeVisible();
    await verificarAyuda(page, 'Mallas Curriculares');
    await page.getByRole('main').getByRole('link', { name: 'Nueva malla' }).click();
    await expect(page.getByRole('heading', { name: 'Nueva malla', exact: true })).toBeVisible();
    await verificarAyuda(page, 'Nueva malla');
    await page.getByLabel('Código del plan').fill(codigo.toLowerCase());
    await page.getByLabel('Nombre de la malla').fill('Plan de Ingeniería Informática');
    await page.getByRole('combobox', { name: 'Carrera', exact: true }).selectOption(String(carrera.rows[0].id));
    await page.getByRole('combobox', { name: 'Modalidad', exact: true }).selectOption(String(modalidad.rows[0].id));
    await page.getByRole('button', { name: 'Crear malla' }).click();
    await expect(page).toHaveURL(/\/mallas\/\d+$/);
    const detalle = new URL(page.url()).pathname;
    malla = Number(detalle.split('/').at(-1));
    await verificarAyuda(page, 'Plan de estudios');

    for (const [indice, materia] of materias.rows.entries()) {
      await page.getByRole('combobox', { name: 'Materia del catálogo', exact: true }).selectOption(String(materia.id));
      await page.getByLabel('Período', { exact: true }).fill(String(indice + 1));
      await page.getByRole('button', { name: 'Agregar materia' }).click();
      await expect(page.getByRole('link', { name: new RegExp(curso(indice === 0 ? 'A' : 'B')) })).toBeVisible();
    }

    await page.getByRole('link', { name: new RegExp(curso('B')) }).click();
    await expect(page.getByRole('heading', { name: 'Programación avanzada', exact: true })).toBeVisible();
    await page.getByLabel('Período', { exact: true }).fill('3');
    await page.getByRole('button', { name: 'Guardar período' }).click();
    await expect(page.getByRole('heading', { name: 'Período 3', exact: true })).toBeVisible();
    await page.getByRole('checkbox', { name: /Fundamentos de programación/ }).check();
    await page.getByRole('button', { name: 'Guardar correlatividades' }).click();
    await expect(page.getByRole('link', { name: new RegExp(curso('B')) })).toContainText(`Requiere ${curso('A')}`);
    await page.reload();
    await expect(page.getByRole('checkbox', { name: /Fundamentos de programación/ })).toBeChecked();
    const guardada = await cliente.query(
      'SELECT periodo, (SELECT count(*)::int FROM correlatividad WHERE malla_materia_id=mm.id) AS requisitos FROM malla_materia mm WHERE malla_id=$1 AND materia_id=$2',
      [malla, materias.rows[1].id],
    );
    expect(guardada.rows).toEqual([{ periodo: 3, requisitos: 1 }]);

    await page.getByRole('link', { name: new RegExp(curso('A') + ' Fundamentos') }).click();
    await page.getByRole('checkbox', { name: /Programación avanzada/ }).check();
    await page.getByRole('button', { name: 'Guardar correlatividades' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'genera un ciclo' })).toBeVisible();
    await confirmar(page, 'Quitar de la malla');
    await expect(page.getByRole('alert').filter({ hasText: 'Quitá las correlatividades' })).toBeVisible();

    await page.getByRole('link', { name: 'Editar ficha' }).click();
    await page.getByLabel('Nombre de la malla').fill('Plan de Ingeniería Informática actualizado');
    await page.getByRole('button', { name: 'Guardar cambios' }).click();
    await expect(page.getByRole('heading', { name: /actualizado/ })).toBeVisible();
    await confirmar(page, 'Eliminar malla');
    await expect(page.getByRole('alert').filter({ hasText: 'Quitá las materias' })).toBeVisible();

    await page.getByRole('link', { name: 'Ver reporte' }).click();
    await expect(page.getByRole('navigation', { name: 'Ir a un período' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /actualizado/ })).toBeVisible();
    const periodo3 = page.getByRole('region', { name: 'Período 3' });
    await expect(periodo3).toContainText('Programación avanzada');
    await expect(periodo3).toContainText(`Requiere ${curso('A')}`);
    await verificarAyuda(page, 'Consulta de malla');
    const descargado = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Descargar PDF' }).click();
    expect((await descargado).suggestedFilename()).toBe(`malla-${codigo}.pdf`);
    const invalid = await page.request.get('/consulta/sin-id/pdf');
    expect(invalid.status()).toBe(404);
    await page.getByRole('link', { name: 'Editar malla' }).click();
    await expect(page.getByRole('heading', { name: 'Incorporar materia' })).toBeVisible();

    await page.goto('/mallas');
    await page.getByRole('searchbox', { name: 'Buscar mallas' }).fill(codigo.toLowerCase());
    await page.getByRole('button', { name: 'Buscar', exact: true }).click();
    await expect(page.getByRole('link', { name: new RegExp(codigo) })).toHaveCount(1);
    await page.getByRole('link', { name: new RegExp(codigo) }).click();
    await expect(page.getByRole('heading', { name: 'Materias por período' })).toBeVisible();
    await page.screenshot({ path: 'test-results/mallas-escritorio.png', fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: 'test-results/mallas-movil.png', fullPage: true });

    await page.getByRole('link', { name: new RegExp(curso('B')) }).click();
    await page.getByRole('checkbox', { name: /Fundamentos de programación/ }).uncheck();
    await page.getByRole('button', { name: 'Guardar correlatividades' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Correlatividades actualizadas' })).toBeVisible();
    await confirmar(page, 'Quitar de la malla');
    await expect(page.getByRole('link', { name: new RegExp(curso('B')) })).toHaveCount(0);
    await page.getByRole('link', { name: new RegExp(curso('A')) }).click();
    await confirmar(page, 'Quitar de la malla');
    await expect(page.getByRole('link', { name: new RegExp(curso('A')) })).toHaveCount(0);

    await page.getByRole('link', { name: 'Editar ficha' }).click();
    await confirmar(page, 'Eliminar malla');
    await expect(page.getByRole('status')).toContainText('Malla eliminada');
    const eliminada = await cliente.query('SELECT id FROM malla WHERE id=$1', [malla]);
    expect(eliminada.rowCount).toBe(0);
  } finally {
    try {
      const filtro = 'SELECT m.id FROM malla m JOIN carrera c ON c.id=m.carrera_id WHERE c.codigo=$1 AND m.codigo_plan=$1';
      await cliente.query(`DELETE FROM correlatividad WHERE malla_id IN (${filtro})`, [codigo]);
      await cliente.query(`DELETE FROM malla_materia WHERE malla_id IN (${filtro})`, [codigo]);
      await cliente.query(`DELETE FROM malla WHERE id IN (${filtro})`, [codigo]);
      await cliente.query('DELETE FROM materia WHERE codigo IN ($1,$2)', [curso('A'), curso('B')]);
      await cliente.query('DELETE FROM carrera WHERE codigo=$1', [codigo]);
      await cliente.query('DELETE FROM modalidad WHERE codigo=$1', [codigo]);
      await cliente.query('DELETE FROM facultad WHERE codigo=$1', [codigo]);
    } finally {
      await cliente.end();
    }
  }
});
