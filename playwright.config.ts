import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  timeout: 30000,
  
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'web-admin',
      use: { 
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:3000',
      },
      testMatch: /web-admin\/.*.spec.ts/,
    },
    {
      name: 'app-paciente',
      use: { 
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:3002',
      },
      testMatch: /app-paciente\/.*.spec.ts/,
    },
    {
      name: 'app-doctor',
      use: { 
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:3003',
      },
      testMatch: /app-doctor\/.*.spec.ts/,
    },
  ],

  webServer: [
    {
      command: 'pnpm --filter web-admin dev',
      url: 'http://localhost:3000',
      reuseExistingServer: true,
      timeout: 120000,
    },
    {
      command: 'pnpm --filter app-paciente dev',
      url: 'http://localhost:3002',
      reuseExistingServer: true,
      timeout: 120000,
    },
    {
      command: 'pnpm --filter app-doctor dev',
      url: 'http://localhost:3003',
      reuseExistingServer: true,
      timeout: 120000,
    },
  ],
});
