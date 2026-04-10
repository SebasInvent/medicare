import { test, expect } from '@playwright/test';

test.describe('App Paciente - Autenticación', () => {
  test('debe mostrar página de login con animaciones', async ({ page }) => {
    await page.goto('/login');
    
    // Verificar que carga la página de login
    await expect(page.getByRole('heading', { name: /medicare/i })).toBeVisible();
    await expect(page.getByText(/tu salud, en tus manos/i)).toBeVisible();
  });

  test('debe mostrar opciones de login', async ({ page }) => {
    await page.goto('/login');
    
    // Verificar botones de login
    await expect(page.getByRole('button', { name: /face id/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /cédula/i })).toBeVisible();
  });

  test('debe navegar a login con cédula', async ({ page }) => {
    await page.goto('/login');
    
    // Click en login con cédula
    await page.getByRole('button', { name: /cédula/i }).click();
    
    // Verificar que aparece el formulario
    await expect(page.getByPlaceholder(/1234567890/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /ingresar/i })).toBeVisible();
  });

  test('debe poder volver al menú de selección', async ({ page }) => {
    await page.goto('/login');
    
    // Ir a login con cédula
    await page.getByRole('button', { name: /cédula/i }).click();
    await page.waitForTimeout(500);
    
    // Volver
    await page.getByRole('button', { name: /volver/i }).click();
    
    // Verificar que vuelve al menú
    await expect(page.getByRole('button', { name: /face id/i })).toBeVisible();
  });

  test('debe mostrar error con cédula inválida', async ({ page }) => {
    await page.goto('/login');
    
    // Ir a login con cédula
    await page.getByRole('button', { name: /cédula/i }).click();
    
    // Ingresar cédula inválida
    await page.getByPlaceholder(/1234567890/i).fill('0000000000');
    await page.getByRole('button', { name: /ingresar/i }).click();
    
    // Esperar error
    await expect(page.getByText(/error|no encontrad/i)).toBeVisible({ timeout: 10000 });
  });

  test('debe tener link para registro', async ({ page }) => {
    await page.goto('/login');
    
    // Verificar botón de registro
    await expect(page.getByRole('button', { name: /crear mi cuenta|registrarme/i })).toBeVisible();
  });
});

test.describe('App Paciente - Protección de Rutas', () => {
  test('debe redirigir a login si no está autenticado', async ({ page }) => {
    // Intentar acceder a ruta protegida
    await page.goto('/inicio');
    
    // Debe redirigir a login
    await expect(page).toHaveURL(/.*login/);
  });

  test('debe redirigir desde triage si no está autenticado', async ({ page }) => {
    await page.goto('/triage');
    await expect(page).toHaveURL(/.*login/);
  });

  test('debe redirigir desde citas si no está autenticado', async ({ page }) => {
    await page.goto('/citas');
    await expect(page).toHaveURL(/.*login/);
  });
});
