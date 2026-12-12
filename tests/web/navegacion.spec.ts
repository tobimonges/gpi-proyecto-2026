import { expect, test } from '@playwright/test';

test('permite cambiar de módulo desde una ficha y señala la ruta actual', async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.goto('/datos-base/materias');

  const menu = page.getByRole('navigation', { name: 'Navegación principal' });
  await expect(menu.getByRole('link', { name: 'Materias', exact: true })).toHaveAttribute('aria-current', 'page');
  await menu.getByRole('link', { name: 'Consulta y Reportes' }).click();
  await expect(page.getByRole('heading', { name: 'Consulta y Reportes', exact: true })).toBeVisible();
  await menu.getByRole('link', { name: 'Mallas Curriculares' }).click();
  await expect(page.getByRole('heading', { name: 'Mallas Curriculares', exact: true })).toBeVisible();
  await menu.getByRole('link', { name: 'Facultades', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Catálogo de facultades' })).toBeVisible();
});

test('abre y cierra el menú en una pantalla pequeña', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/mallas');

  const abrir = page.getByRole('button', { name: 'Menú', exact: true });
  const menu = page.getByRole('dialog', { name: 'Navegación' });
  await abrir.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(abrir).toBeFocused();
  await abrir.click();
  await menu.getByRole('link', { name: 'Carreras', exact: true }).click();
  await expect(menu).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Catálogo de carreras' })).toBeVisible();
});
