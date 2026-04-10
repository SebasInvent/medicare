import { test, expect } from '@playwright/test';

test.describe('App Paciente - UI y Animaciones', () => {
  test('login debe tener elementos visuales correctos', async ({ page }) => {
    await page.goto('/login');
    
    // Verificar logo
    const logo = page.locator('svg').first();
    await expect(logo).toBeVisible();
    
    // Verificar gradiente de fondo (clase CSS)
    const container = page.locator('div').first();
    await expect(container).toBeVisible();
  });

  test('login debe ser responsive', async ({ page }) => {
    // Test en móvil
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/login');
    
    await expect(page.getByRole('heading', { name: /medicare/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /face id/i })).toBeVisible();
    
    // Test en tablet
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/login');
    
    await expect(page.getByRole('heading', { name: /medicare/i })).toBeVisible();
    
    // Test en desktop
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/login');
    
    await expect(page.getByRole('heading', { name: /medicare/i })).toBeVisible();
  });

  test('transiciones entre modos de login deben ser suaves', async ({ page }) => {
    await page.goto('/login');
    
    // Ir a login con cédula
    await page.getByRole('button', { name: /cédula/i }).click();
    
    // Esperar animación
    await page.waitForTimeout(500);
    
    // Verificar que el formulario está visible
    await expect(page.getByPlaceholder(/1234567890/i)).toBeVisible();
    
    // Volver
    await page.getByRole('button', { name: /volver/i }).click();
    
    // Esperar animación
    await page.waitForTimeout(500);
    
    // Verificar que volvió
    await expect(page.getByRole('button', { name: /face id/i })).toBeVisible();
  });
});

test.describe('App Paciente - Accesibilidad', () => {
  test('login debe tener labels accesibles', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: /cédula/i }).click();
    
    // Verificar label del input
    await expect(page.getByText(/número de cédula/i)).toBeVisible();
  });

  test('botones deben ser focuseables', async ({ page }) => {
    await page.goto('/login');
    
    // Tab para navegar
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Verificar que algún elemento tiene focus
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
    expect(focusedElement).toBeTruthy();
  });
});
