import { defineConfig, devices } from '@playwright/test';
import { workspaceRoot } from '@nx/devkit';

const baseURL = process.env['BASE_URL'] || 'http://localhost:4200';

// Screenshot generation only, run via `pnpm run media` against the running
// Tilt stack. Separate from the default e2e config so normal test runs stay
// fast and never rewrite the committed images in docs/media.
export default defineConfig({
  testDir: './media',
  outputDir: './test-output/media',
  use: {
    baseURL,
    trace: 'off',
  },
  webServer: {
    command: 'pnpm exec nx serve pokemon-ui',
    url: 'http://localhost:4200',
    reuseExistingServer: !process.env.CI,
    cwd: workspaceRoot,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // fixed size so committed screenshots stay stable across machines
        viewport: { width: 1280, height: 800 },
      },
    },
  ],
});
