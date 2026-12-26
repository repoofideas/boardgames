import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4329/boardgames/';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: url, trace: 'retain-on-failure' },
  webServer: { command: 'npx astro preview --port 4329 --ignore-lock', url, reuseExistingServer: false },
  projects: [
    { name: 'android', use: { ...devices['Pixel 7'] } },
    { name: 'iphone', use: { ...devices['iPhone 14'] } },
  ],
});
