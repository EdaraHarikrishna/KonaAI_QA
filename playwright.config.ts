import { defineConfig, devices } from '@playwright/test';
import * as path from 'path';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  globalSetup: require.resolve('./tests/global-setup'),
  testDir: './tests/specs',
  testMatch: '**/*.spec.ts',
  // Timeout: 0 (No limit) as per previous WaitTime.testTimeout
  timeout: 0,
  expect: {
    // 3000ms as per previous WaitTime.apiResponse
    timeout: 3000,
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.05, // Allow 5% pixel difference (good for cross-browser generic tests)
    },
  },
  snapshotDir: './tests/snapshots',
  fullyParallel: true, // Future-proof: Tests must be independent
  forbidOnly: !!process.env.CI,

  // Retry Configuration for Self-Healing
  // - First run: All tests execute
  // - If test fails: Self-healing activates, YAML updates, test retries ONCE
  // - If still fails: Test marked as failed
  retries: process.env.CI ? 2 : 1,  // 1 retry for self-healing

  // Workers Configuration
  // CI: 4 workers (balanced)
  // Local: 50% of CPU cores (safer than hardcoded 6)
  workers: process.env.CI ? 4 : undefined,
  reporter: [
    ['html', { outputFolder: 'tests/reports', open: 'never', title: 'KonaAi2.0 Covasant Application Automation Framework' }],
    ['json', { outputFile: 'tests/reports/summary.json' }],
    ['list'],
    ['./tests/reporters/AutoApiReporter.ts']
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://konaai-dev.mykonaai.com',
    trace: 'retain-on-failure', // Better for debugging
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    viewport: null,
    launchOptions: {
      headless: false,
      slowMo: 1000,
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
