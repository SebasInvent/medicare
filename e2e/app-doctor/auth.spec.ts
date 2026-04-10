import { test, expect } from '@playwright/test';

test.describe('App Doctor - Autenticación', () => {
  test('debe mostrar página de login', async ({ page }) => {
    await page.goto('/login');
    
    // Verificar elementos del login
    await expect(page.getByRole('heading', { name: /medicare|doctor|profesional/i })).toBeVisible();
  });

  test('debe tener campo de licencia médica', async ({ page }) => {
    await page.goto('/login');
    
    // Verificar campo de licencia
    const licenseInput = page.getByPlaceholder(/licencia|license|matrícula/i);
    await expect(licenseInput).toBeVisible();
  });

  test('debe mostrar opciones de login', async ({ page }) => {
    await page.goto('/login');
    
    // Verificar botones
    await expect(page.getByRole('button', { name: /face id|facial/i })).toBeVisible();
  });

  test('debe mostrar error con licencia inválida', async ({ page }) => {
    await page.goto('/login');
    
    // Buscar input de licencia
    const licenseInput = page.getByPlaceholder(/licencia|license|matrícula/i);
    
    if (await licenseInput.isVisible()) {
      await licenseInput.fill('INVALID999');
      await page.getByRole('button', { name: /ingresar|entrar|login/i }).click();
      
      // Esperar error
      await expect(page.getByText(/error|no encontrad|inválid/i)).toBeVisible({ timeout: 10000 });
    }
  });
});

test.describe('App Doctor - Protección de Rutas', () => {
  test('debe redirigir a login si no está autenticado', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/.*login/);
  });

  test('debe redirigir desde pacientes si no está autenticado', async ({ page }) => {
    await page.goto('/pacientes');
    await expect(page).toHaveURL(/.*login/);
  });

  test('debe redirigir desde agenda si no está autenticado', async ({ page }) => {
    await page.goto('/agenda');
    await expect(page).toHaveURL(/.*login/);
  });

  test('debe redirigir desde consultas si no está autenticado', async ({ page }) => {
    await page.goto('/consultas');
    await expect(page).toHaveURL(/.*login/);
  });
});

test.describe('App Doctor - UI', () => {
  test('login debe ser responsive en móvil', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/login');
    
    // Verificar que los elementos son visibles
    await expect(page.getByRole('button', { name: /face id|facial/i })).toBeVisible();
  });

  test('login debe ser responsive en desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/login');
    
    await expect(page.getByRole('button', { name: /face id|facial/i })).toBeVisible();
  });
});
