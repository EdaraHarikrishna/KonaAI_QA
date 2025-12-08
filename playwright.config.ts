import { defineConfig, devices } from '@playwright/test';
import * as path from 'path';
import dotenv from 'dotenv';
import { WaitTime } from './tests/utils/waitTime.util';

dotenv.config();

export default defineConfig({
  globalSetup: require.resolve('./tests/global-setup'),
  testDir: './tests/specs',
  timeout: WaitTime.testTimeout,
  expect: {
    timeout: WaitTime.apiResponse,
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  
  // Retry Configuration for Self-Healing
  // - First run: All tests execute
  // - If test fails: Self-healing activates, YAML updates, test retries ONCE
  // - If still fails: Test marked as failed
  retries: process.env.CI ? 2 : 1,  // 1 retry for self-healing
  
  // Workers Configuration
  // CI: 1 worker (for stability)
  // Local: 6 workers (for parallel execution as requested)
  workers: 6,
  reporter: [
    ['html', { outputFolder: 'tests/reports', open: 'never' }],
    ['json', { outputFile: 'tests/reports/summary.json' }],
    ['list']
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://konaai-dev.mykonaai.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    viewport: null,
    launchOptions: {
      headless: false,
      slowMo: WaitTime.interaction,
      args: ['--start-maximized']
    }
  },
  projects: [
    {
      name: 'Google Chrome',
      use: { 
        channel: 'chrome',
        viewport: null
      },
    },
  ],
  outputDir: 'tests/logs/screenshots',
});
