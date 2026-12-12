import { test, expect, type Page } from '@playwright/test';
import { existsSync } from 'node:fs';
import pg from 'pg';

const catalogos = [
  { ruta: 'facultades', tabla: 'facultad', titulo: 'Facultades' },
  { ruta: 'modalidades', tabla: 'modalidad', titulo: 'Modalidades' },
  { ruta: 'carreras', tabla: 'carrera', titulo: 'Carreras' },
  { ruta: 'materias', tabla: 'materia', titulo: 'Materias' },
] as const;

async function buscar(page: Page, codigo: string) {
  await page.getByLabel('Buscar por código o nombre').fill(codigo);
  await page.getByRole('button', { name: 'Buscar', exact: true }).click();
}

async function borrar(page: Page, codigo: string, aceptar = true) {
  page.once('dialog', dialog => aceptar ? dialog.accept() : dialog.dismiss());
  await page.getByRole('button', { name: `Eliminar ${codigo}`, exact: true }).click();
}

test('menú, ayuda y gestión completa de Datos Base', async ({ page }) => {
  test.setTimeout(120000);
  if (existsSync('.env')) process.loadEnvFile('.env');
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  const prefijo = `TEST-WEB-${Date.now()}`;
  const facultad = `${prefijo}-1`;
  await client.connect();
  try {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Menú principal' })).toBeVisible();
    await page.getByRole('button', { name: 'Ayuda F1' }).click();
    await expect(page.getByRole('dialog', { name: /Menú principal/ })).toBeVisible();
    await page.getByRole('button', { name: 'Cerrar ayuda' }).click();
    await page.getByRole('navigation', { name: 'Módulos del sistema' }).getByRole('link', { name: /Datos Base/ }).click();
    await expect(page.getByRole('heading', { name: 'Datos Base', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Ayuda F1' })).toBeEnabled();
    await page.getByRole('button', { name: 'Ayuda F1' }).focus();
    await page.keyboard.press('F1');
    await expect(page.getByRole('dialog', { name: /Datos Base/ })).toBeVisible();
    await page.keyboard.press('Escape');

    for (const [index, catalogo] of catalogos.entries()) {
      const codigo = `${prefijo}-${index + 1}`;
      const nombre = `Registro de prueba O'Brien ${index + 1}`;
      const form = page.locator('.catalog-form');
      await page.getByRole('main').getByRole('link', { name: catalogo.titulo, exact: true }).click();
      await expect(page.getByRole('heading', { name: `Catálogo de ${catalogo.titulo.toLowerCase()}` })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Ayuda F1' })).toBeEnabled();
      await page.getByRole('button', { name: 'Ayuda F1' }).focus();
      await page.keyboard.press('F1');
      await expect(page.getByRole('dialog', { name: `Manual de usuario · ${catalogo.titulo}` })).toBeVisible();
      await page.keyboard.press('Escape');

      await form.getByLabel('Código', { exact: true }).fill(codigo.toLowerCase());
      await form.getByLabel(/^Nombre de la /).fill(nombre);
      if (catalogo.tabla === 'carrera') {
        const { rows } = await client.query('SELECT id FROM facultad WHERE codigo=$1', [facultad]);
        await form.getByLabel('Facultad', { exact: true }).selectOption(String(rows[0].id));
      }
      await form.getByRole('button', { name: /^Guardar / }).click();
      await expect(form.getByRole('status')).toContainText(`${codigo} guardada correctamente`);

      await buscar(page, codigo.toLowerCase());
      const fila = page.getByRole('row').filter({ hasText: codigo });
      await expect(fila).toContainText(nombre);
      await page.reload();
      await expect(fila).toContainText(nombre);

      await form.getByLabel('Código', { exact: true }).fill(codigo);
      await form.getByLabel(/^Nombre de la /).fill(nombre);
      if (catalogo.tabla === 'carrera') {
        const { rows } = await client.query('SELECT id FROM facultad WHERE codigo=$1', [facultad]);
        await form.getByLabel('Facultad', { exact: true }).selectOption(String(rows[0].id));
      }
      await form.getByRole('button', { name: /^Guardar / }).click();
      await expect(form.getByRole('alert')).toContainText('con ese código');

      await fila.getByRole('link', { name: `Editar ${codigo}` }).click();
      await expect(form.getByLabel(/^Nombre de la /)).toHaveValue(nombre);
      await expect(form.getByRole('button', { name: 'Guardar cambios' })).toBeVisible();
      await form.getByLabel(/^Nombre de la /).fill(`${nombre} actualizado`);
      await expect(form.getByLabel(/^Nombre de la /)).toHaveValue(`${nombre} actualizado`);
      await form.getByRole('button', { name: 'Guardar cambios' }).click();
      await expect(form.getByRole('status')).toContainText('actualizada correctamente');
      const result = await client.query(`SELECT nombre FROM ${catalogo.tabla} WHERE codigo=$1`, [codigo]);
      expect(result.rows[0].nombre).toBe(`${nombre} actualizado`);
      await expect(fila).toContainText(`${nombre} actualizado`);

      if (catalogo.tabla === 'materia') {
        await page.screenshot({ path: 'test-results/materias-escritorio.png', fullPage: true });
        await page.setViewportSize({ width: 390, height: 844 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
        await page.screenshot({ path: 'test-results/materias-movil.png', fullPage: true });
      }
      await page.getByRole('navigation', { name: 'Ubicación' }).getByRole('link', { name: 'Datos Base', exact: true }).click();
    }

    await page.goto('/datos-base/facultades');
    await buscar(page, facultad);
    await borrar(page, facultad);
    await expect(page.getByRole('row').filter({ hasText: facultad }).getByRole('alert'))
      .toContainText('otros registros la utilizan');
    for (const index of [2, 0, 1, 3]) {
      const catalogo = catalogos[index];
      const codigo = `${prefijo}-${index + 1}`;
      await page.goto(`/datos-base/${catalogo.ruta}`);
      await buscar(page, codigo);
      const fila = page.getByRole('row').filter({ hasText: codigo });
      await expect(fila).toBeVisible();
      await borrar(page, codigo, false);
      await expect(fila).toBeVisible();
      await borrar(page, codigo);
      await expect(fila).toHaveCount(0);
      const result = await client.query(`SELECT id FROM ${catalogo.tabla} WHERE codigo=$1`, [codigo]);
      expect(result.rowCount).toBe(0);
    }
  } finally {
    try {
      for (const index of [2, 0, 1, 3])
        await client.query(`DELETE FROM ${catalogos[index].tabla} WHERE codigo=$1`, [`${prefijo}-${index + 1}`]);
    } finally {
      await client.end();
    }
  }
});
