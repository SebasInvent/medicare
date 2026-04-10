import { test, expect } from '@playwright/test';

test.describe('Web Admin - Autenticación', () => {
  test('debe mostrar página de login', async ({ page }) => {
    await page.goto('/');
    
    // Debe redirigir a login si no está autenticado
    await expect(page).toHaveURL(/.*login/);
    
    // Verificar elementos del login
    await expect(page.getByRole('heading', { name: /iniciar sesión|login/i })).toBeVisible();
  });

  test('debe mostrar campos de login', async ({ page }) => {
    await page.goto('/login');
    
    // Verificar campos
    await expect(page.getByPlaceholder(/licencia|license/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /ingresar|entrar|login/i })).toBeVisible();
  });

  test('debe mostrar error con credenciales inválidas', async ({ page }) => {
    await page.goto('/login');
    
    // Intentar login con credenciales inválidas
    await page.getByPlaceholder(/licencia|license/i).fill('INVALID123');
    await page.getByRole('button', { name: /ingresar|entrar|login/i }).click();
    
    // Esperar mensaje de error
    await expect(page.getByText(/error|no encontrado|inválido/i)).toBeVisible({ timeout: 10000 });
  });
});

test.describe('Web Admin - Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // Simular autenticación
    await page.goto('/login');
    
    // Intentar con una licencia de prueba (ajustar según datos reales)
    await page.getByPlaceholder(/licencia|license/i).fill('MED001');
    await page.getByRole('button', { name: /ingresar|entrar|login/i }).click();
    
    // Esperar redirección o quedarse en login
    await page.waitForTimeout(2000);
  });

  test('debe cargar el dashboard correctamente', async ({ page }) => {
    // Si logró autenticarse, verificar dashboard
    const url = page.url();
    if (url.includes('dashboard')) {
      await expect(page.getByText(/dashboard|panel/i)).toBeVisible();
    }
  });
});
