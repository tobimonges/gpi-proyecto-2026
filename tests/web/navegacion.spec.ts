import { expect, test } from '@playwright/test';

test('despliega los grupos, conserva accesos directos y señala la página activa', async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.goto('/datos-base/materias');

  const menu = page.getByRole('navigation', { name: 'Navegación principal' });
  const datos = menu.getByRole('button', { name: 'Datos Base', exact: true });
  const mallas = menu.getByRole('button', { name: 'Mallas Curriculares', exact: true });
  await expect(datos).toHaveAttribute('aria-expanded', 'true');
  await expect(menu.getByRole('link', { name: 'Materias', exact: true })).toHaveAttribute('aria-current', 'page');
  await datos.focus();
  await page.keyboard.press('Space');
  await expect(datos).toHaveAttribute('aria-expanded', 'false');
  await expect(menu.getByRole('link', { name: 'Materias', exact: true })).toBeHidden();

  await menu.getByRole('link', { name: 'Consulta y Reportes' }).click();
  await expect(page.getByRole('heading', { name: 'Consulta y Reportes', exact: true })).toBeVisible();
  await mallas.click();
  await menu.getByRole('link', { name: 'Ver mallas' }).click();
  await expect(page.getByRole('heading', { name: 'Mallas Curriculares', exact: true })).toBeVisible();
  await expect(mallas).toHaveAttribute('aria-expanded', 'true');
  if (await datos.getAttribute('aria-expanded') === 'false') await datos.click();
  await menu.getByRole('link', { name: 'Facultades', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Catálogo de facultades' })).toBeVisible();
  const ruta = page.getByRole('navigation', { name: 'Ubicación' });
  await expect(ruta.locator('[aria-current="page"]')).toHaveText('Facultades');
  await ruta.getByRole('link', { name: 'Datos Base', exact: true }).click();
  await expect(ruta.locator('[aria-current="page"]')).toHaveText('Datos Base');
  await expect(menu.getByRole('link', { name: 'Ver catálogos' })).toHaveAttribute('aria-current', 'page');
});

test('abre y cierra el menú en una pantalla pequeña', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/mallas');

  const abrir = page.getByRole('button', { name: 'Menú', exact: true });
  const menu = page.getByRole('dialog', { name: 'Navegación' });
  await abrir.click();
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('button', { name: 'Mallas Curriculares' })).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(abrir).toBeFocused();
  await abrir.click();
  await menu.getByRole('button', { name: 'Datos Base' }).click();
  await menu.getByRole('link', { name: 'Carreras', exact: true }).click();
  await expect(menu).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Catálogo de carreras' })).toBeVisible();
});

test('sigue el tema del sistema y conserva la elección explícita', async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const raiz = page.locator('html');
  const tema = page.getByRole('combobox', { name: 'Apariencia' });
  await expect(raiz).toHaveAttribute('data-tema', 'oscuro');
  await tema.selectOption('claro');
  await expect(raiz).toHaveAttribute('data-tema', 'claro');
  await page.reload();
  await expect(tema).toHaveValue('claro');
  await expect(raiz).toHaveAttribute('data-tema', 'claro');
  await tema.selectOption('sistema');
  await expect(raiz).toHaveAttribute('data-tema', 'oscuro');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(raiz).toHaveAttribute('data-tema', 'claro');
});
