/** Browser tests of the built site: `pnpm build`, then `pnpm test:e2e`. */

import { defineConfig, devices } from '@playwright/test';

const port = 3100;
const launchOptions = {
  // Without a real graphics card the 3D pages are too slow to test fairly.
  args: [
    '--ignore-gpu-blocklist',
    '--enable-gpu',
    ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []),
  ],
  // Lets you use an installed Chrome instead of Playwright's own download.
  executablePath: process.env.CHROME_PATH,
};

export default defineConfig({
  testDir: './e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // The 3D pages share one graphics card, so run them one at a time.
  workers: 1,
  timeout: 45_000,
  reporter: 'list',
  use: {
    baseURL: process.env.BASE_URL ?? `http://localhost:${port}`,
    launchOptions,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'sideways', use: { ...devices['Pixel 7 landscape'] } },
    {
      name: 'tablet',
      use: { viewport: { width: 820, height: 1180 }, hasTouch: true },
    },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `pnpm start -p ${port}`,
        url: `http://localhost:${port}`,
        reuseExistingServer: true,
      },
});
