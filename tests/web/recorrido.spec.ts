import { expect, test } from '@playwright/test';
import { existsSync } from 'node:fs';
import pg from 'pg';

test('guía la creación real de una materia y una malla hasta el reporte', async ({ page }) => {
  test.setTimeout(120000);
  if (existsSync('.env')) process.loadEnvFile('.env');
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  const codigo = `TEST-GUIA-${Date.now()}`;
  await client.connect();
  try {
    const facultad = await client.query('INSERT INTO facultad(codigo,nombre) VALUES ($1,$2) RETURNING id', [codigo, 'Facultad de prueba']);
    const carrera = await client.query('INSERT INTO carrera(codigo,nombre,facultad_id) VALUES ($1,$2,$3) RETURNING id',
      [codigo, 'Carrera de prueba', facultad.rows[0].id]);
    const modalidad = await client.query('INSERT INTO modalidad(codigo,nombre) VALUES ($1,$2) RETURNING id', [codigo, 'Modalidad de prueba']);
    await page.goto('/');
    await page.getByRole('link', { name: 'Iniciar recorrido' }).click();
    await expect(page.getByRole('heading', { name: 'Registrá una materia' })).toBeVisible();
    await page.getByLabel('Código', { exact: true }).fill(codigo);
    await page.getByLabel('Nombre de la materia', { exact: true }).fill('Programación aplicada de prueba');
    await page.getByRole('button', { name: 'Guardar materia' }).click();
    await page.getByRole('link', { name: 'Ir a Nueva malla' }).click();

    await expect(page.getByRole('heading', { name: 'Creá la malla' })).toBeVisible();
    await page.getByLabel('Código del plan').fill(codigo);
    await page.getByLabel('Nombre de la malla').fill('Malla del recorrido de prueba');
    await page.getByRole('combobox', { name: 'Carrera', exact: true }).selectOption(String(carrera.rows[0].id));
    await page.getByRole('combobox', { name: 'Modalidad', exact: true }).selectOption(String(modalidad.rows[0].id));
    await page.getByRole('button', { name: 'Crear malla' }).click();
    await expect(page.getByRole('heading', { name: 'Ubicá la materia en un período' })).toBeVisible();

    await page.getByRole('searchbox', { name: 'Buscar materia' }).fill('zz sin resultado zz');
    await expect(page.getByRole('status')).toContainText('Sin coincidencias');
    await page.getByRole('searchbox', { name: 'Buscar materia' }).fill('programacion aplicada de prueba');
    const selector = page.getByRole('combobox', { name: 'Materia del catálogo' });
    await selector.selectOption({ label: `${codigo} · Programación aplicada de prueba` });
    await page.getByLabel('Período', { exact: true }).fill('3');
    await page.getByRole('button', { name: 'Agregar materia' }).click();

    await page.getByRole('link', { name: 'Abrir materia' }).click();
    await expect(page.getByRole('heading', { name: 'Elegí un prerrequisito si corresponde' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Elegí un prerrequisito si corresponde' })).toBeVisible();
    await page.getByRole('link', { name: 'Continuar al reporte' }).click();
    await expect(page.getByRole('heading', { name: 'Revisá el reporte' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Período 3' })).toContainText(codigo);
    await page.getByRole('button', { name: 'Terminar recorrido' }).click();
    await expect(page.getByRole('heading', { name: 'Revisá el reporte' })).toBeHidden();
    await page.getByRole('button', { name: 'Ayuda F1' }).click();
    await expect(page.getByRole('dialog').getByRole('link', { name: 'Iniciar recorrido' })).toBeVisible();
  } finally {
    try {
      await client.query('DELETE FROM malla_materia WHERE malla_id IN (SELECT id FROM malla WHERE codigo_plan=$1)', [codigo]);
      await client.query('DELETE FROM malla WHERE codigo_plan=$1', [codigo]);
      for (const tabla of ['materia', 'carrera', 'modalidad', 'facultad']) {
        await client.query(`DELETE FROM ${tabla} WHERE codigo=$1`, [codigo]);
      }
    } finally {
      await client.end();
    }
  }
});

test('permite omitir la invitación y abrir el recorrido desde Ayuda F1', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Ahora no' }).click();
  await page.reload();
  await expect(page.getByRole('complementary', { name: 'Primer recorrido' })).toBeHidden();
  await page.getByRole('button', { name: 'Ayuda F1' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Iniciar recorrido' }).click();
  await expect(page.getByRole('heading', { name: 'Registrá una materia' })).toBeVisible();
});
