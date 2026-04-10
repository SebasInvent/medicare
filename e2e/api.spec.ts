import { test, expect } from '@playwright/test';

const API_URL = 'http://localhost:3001';

test.describe('API Backend - Health Check', () => {
  test('backend debe estar corriendo', async ({ request }) => {
    const response = await request.get(`${API_URL}/`);
    expect(response.ok()).toBeTruthy();
  });
});

test.describe('API Backend - Autenticación', () => {
  test('debe rechazar login sin credenciales', async ({ request }) => {
    const response = await request.post(`${API_URL}/auth/login`, {
      data: {}
    });
    expect(response.status()).toBe(400);
  });

  test('debe rechazar login con licencia inválida', async ({ request }) => {
    const response = await request.post(`${API_URL}/auth/login`, {
      data: { license: 'INVALID999' }
    });
    expect(response.status()).toBeGreaterThanOrEqual(400);
  });

  test('debe rechazar login de paciente con cédula inválida', async ({ request }) => {
    const response = await request.post(`${API_URL}/auth/login-patient-doc`, {
      data: { docType: 'CC', docNumber: '0000000000' }
    });
    expect(response.status()).toBeGreaterThanOrEqual(400);
  });
});

test.describe('API Backend - Endpoints Protegidos', () => {
  test('debe rechazar acceso a dashboard sin token', async ({ request }) => {
    const response = await request.get(`${API_URL}/dashboard/kpis`);
    expect(response.status()).toBe(401);
  });

  test('debe rechazar acceso a pacientes sin token', async ({ request }) => {
    const response = await request.get(`${API_URL}/patients`);
    expect(response.status()).toBe(401);
  });

  test('debe rechazar acceso a practitioners sin token', async ({ request }) => {
    const response = await request.get(`${API_URL}/practitioners`);
    expect(response.status()).toBe(401);
  });
});

test.describe('API Backend - Face Recognition Endpoints', () => {
  test('debe obtener caras registradas de doctores', async ({ request }) => {
    const response = await request.get(`${API_URL}/auth/registered-faces`);
    expect(response.ok()).toBeTruthy();
    
    const data = await response.json();
    expect(data).toHaveProperty('count');
    expect(data).toHaveProperty('users');
    expect(Array.isArray(data.users)).toBeTruthy();
  });

  test('debe obtener caras registradas de pacientes', async ({ request }) => {
    const response = await request.get(`${API_URL}/auth/registered-patients-faces`);
    expect(response.ok()).toBeTruthy();
    
    const data = await response.json();
    expect(data).toHaveProperty('count');
    expect(data).toHaveProperty('patients');
    expect(Array.isArray(data.patients)).toBeTruthy();
  });
});
