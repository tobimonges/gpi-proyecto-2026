import { defineConfig } from '@playwright/test';

const port = process.env.PLAYWRIGHT_PORT ?? '3000';
const baseURL = `http://127.0.0.1:${port}`;
const production = process.env.PLAYWRIGHT_PRODUCTION === '1';

export default defineConfig({
  testDir: './tests/web',
  workers: 1,
  use: {
    baseURL,
    browserName: 'chromium',
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {},
  },
  webServer: {
    command: production
      ? process.platform === 'win32' ? 'Iniciar.cmd' : 'npm run iniciar'
      : `npm run dev -- --port ${port}`,
    env: { PORT: port },
    url: baseURL,
    reuseExistingServer: !production && !process.env.CI,
    timeout: 120000,
  },
});
