const { test, expect } = require('@playwright/test');
const { mockCatalogApi } = require('./helpers');

test('Un administrador puede crear otra cuenta desde el panel', async ({ page }) => {
  await mockCatalogApi(page);

  const administradores = [{
    id_bibliotecario: 1,
    nombre_completo: 'Administradora actual',
    correo: 'actual@biblioteca.test',
    rol: 'administrador',
    fecha_registro: '2026-01-01 10:00:00'
  }];
  let cuentaCreada;

  await page.route('**/api/usuarios', route => route.fulfill({
    contentType: 'application/json',
    body: '[]'
  }));
  await page.route('**/api/prestamos**', route => {
    const url = new URL(route.request().url());
    const body = url.pathname.endsWith('/estadisticas/resumen')
      ? { totalLibros: 0, disponibles: 0, prestamosActivos: 0, totalUsuarios: 0, atrasados: 0 }
      : [];
    return route.fulfill({ contentType: 'application/json', body: JSON.stringify(body) });
  });
  await page.route('**/api/auth/administradores', async route => {
    if (route.request().method() === 'POST') {
      cuentaCreada = route.request().postDataJSON();
      const nueva = {
        id_bibliotecario: 2,
        nombre_completo: cuentaCreada.nombre_completo,
        correo: cuentaCreada.correo.toLowerCase(),
        rol: 'administrador',
        fecha_registro: '2026-01-02 10:00:00'
      };
      administradores.push(nueva);
      return route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify(nueva)
      });
    }

    return route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify(administradores)
    });
  });
  await page.addInitScript(() => {
    localStorage.setItem('bv_token', 'token-de-prueba');
    localStorage.setItem('bv_bibliotecario', JSON.stringify({
      id_bibliotecario: 1,
      nombre_completo: 'Administradora actual',
      correo: 'actual@biblioteca.test',
      rol: 'administrador'
    }));
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Panel', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Administradores' })).toBeVisible();
  await expect(page.getByText('actual@biblioteca.test')).toBeVisible();

  await page.getByRole('button', { name: 'Crear administrador' }).click();
  const formulario = page.locator('#form-administrador');
  await formulario.getByLabel('Nombre completo').fill('Nuevo administrador');
  await formulario.getByLabel('Correo').fill('nuevo@biblioteca.test');
  await formulario.getByLabel(/Contraseña/).fill('ContraseñaSegura123');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();

  await expect(page.getByText('nuevo@biblioteca.test')).toBeVisible();
  await expect(page.locator('#toast')).toHaveText('Cuenta de administrador creada.');
  expect(cuentaCreada).toEqual({
    nombre_completo: 'Nuevo administrador',
    correo: 'nuevo@biblioteca.test',
    password: 'ContraseñaSegura123'
  });
});
