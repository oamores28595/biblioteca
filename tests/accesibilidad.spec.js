const { test, expect } = require('@playwright/test');
const { mockCatalogApi } = require('./helpers');

test('El catálogo carga sin errores y sus controles principales tienen nombre accesible', async ({ page }) => {
  const errores = [];

  page.on('pageerror', error => {
    errores.push(error.message);
  });

  await mockCatalogApi(page);
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'El catálogo' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Buscar libros' })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Filtrar por categoría' })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'Solo disponibles' })).toBeVisible();

  expect(errores).toEqual([]);
});

test('Las tarjetas del catálogo mantienen el mismo tamaño aunque cambie la longitud del título', async ({ page }) => {
  await mockCatalogApi(page, [
    {
      id_libro: 1,
      titulo: 'Título breve',
      autor: 'Autor de prueba',
      categoria_nombre: 'Ciencia',
      ejemplares_disponibles: 1,
      ejemplares_totales: 1,
      anio_publicacion: 2020
    },
    {
      id_libro: 2,
      titulo: 'Este título de libro es muy largo y debe limitarse a tres líneas para mantener uniforme la altura de todas las tarjetas del catálogo',
      autor: 'Autor de prueba',
      categoria_nombre: 'Agricultura',
      ejemplares_disponibles: 1,
      ejemplares_totales: 1,
      anio_publicacion: 2022
    }
  ]);
  await page.goto('/');

  const tarjetas = page.locator('#shelf-libros .libro-card');
  await expect(tarjetas).toHaveCount(2);
  await expect.poll(async () => tarjetas.evaluateAll(cards =>
    cards.map(card => Math.round(card.getBoundingClientRect().height))
  )).toEqual([300, 300]);

  const estiloTitulo = await tarjetas.nth(1).locator('.libro-titulo').evaluate(title =>
    getComputedStyle(title).webkitLineClamp
  );
  expect(estiloTitulo).toBe('2');
});
