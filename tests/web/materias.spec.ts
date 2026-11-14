import { test, expect } from '@playwright/test';
import { existsSync } from 'node:fs';
import pg from 'pg';

test('guarda, persiste, informa duplicados y mantiene una vista móvil legible', async ({ page }) => {
  if (existsSync('.env.local')) process.loadEnvFile('.env.local');
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  const code = `TEST-WEB-${Date.now()}`;
  const nombre = "Prueba de persistencia O'Brien";
  await client.connect();
  try {
    await page.goto('/');
    const form = page.locator('form.materia-form');
    await expect(page.getByRole('heading', { name: 'Catálogo de materias' })).toBeVisible();
    await page.getByLabel('Código', { exact: true }).fill('   ');
    await page.getByLabel('Nombre de la materia').fill('Materia sin código');
    await page.getByRole('button', { name: 'Guardar materia' }).click();
    await expect(form.getByRole('alert')).toHaveText('Completá el código y el nombre de la materia.');
    await page.getByLabel('Código', { exact: true }).fill(code.toLowerCase());
    await page.getByLabel('Nombre de la materia').fill(nombre);
    await page.getByRole('button', { name: 'Guardar materia' }).click();
    await expect(form.getByRole('status')).toContainText(`${code} guardada correctamente`);
    await page.reload();
    await expect(page.getByRole('row').filter({ hasText: code })).toContainText(nombre);
    const result=await client.query('SELECT nombre FROM materia WHERE codigo=$1',[code]);
    expect(result.rows[0].nombre).toBe(nombre);
    await page.getByLabel('Código', { exact: true }).fill(code);
    await page.getByLabel('Nombre de la materia').fill(nombre);
    await page.getByRole('button', { name: 'Guardar materia' }).click();
    await expect(form.getByRole('alert')).toHaveText('Ya existe una materia con ese código.');
    await page.screenshot({ path: 'test-results/materias-escritorio.png', fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByLabel('Código', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: 'test-results/materias-movil.png', fullPage: true });
  } finally {
    await client.query('DELETE FROM materia WHERE codigo=$1',[code]);
    await client.end();
  }
});
