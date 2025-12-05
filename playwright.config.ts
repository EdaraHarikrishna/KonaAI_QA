import { defineConfig, devices } from '@playwright/test';
import * as path from 'path';
import { TestOptions } from './src/core/fixtures'; // We might need to export this type

/**
 * Playwright Configuration for Enterprise Automation Framework
 * Supports role-based execution via Projects.
 */

// Define the roles directory for easy reference
const ROLES_DIR = path.join(__dirname, 'src/tests/roles');

export default defineConfig<TestOptions>({
  testDir: './src/tests',
  /* Maximum time one test can run for. */
  timeout: 60_000,
  expect: {
    /**
     * Maximum time expect() should wait for the condition to be met.
     * For example in `await expect(locator).toHaveText();`
     */
    timeout: 10_000,
  },
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 4 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['html'],
    ['list']
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: process.env.BASE_URL || 'https://konaai-dev.mykonaai.com',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',

    /* Capture screenshot on failure */
    screenshot: 'only-on-failure',

    /* Retain video on failure */
    video: 'retain-on-failure',
  },

  /* Configure projects for major user roles */
  projects: [
    // --- Role: Instance Admin ---
    {
      name: 'Instance Admin',
      testMatch: '**/roles/instance-admin/**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        roleName: 'instance-admin',
      },
    },
    // --- Role: Client IT ---
    {
      name: 'Client IT',
      testMatch: '**/roles/client-it/**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        roleName: 'client-it',
      },
    },
    // --- Role: Client Admin ---
    {
      name: 'Client Admin',
      testMatch: '**/roles/client-admin/**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        roleName: 'client-admin',
      },
    },
    // --- Role: Project Admin ---
    {
      name: 'Project Admin',
      testMatch: '**/roles/project-admin/**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        roleName: 'project-admin',
      },
    },
    // --- Role: Data Manager ---
    {
      name: 'Data Manager',
      testMatch: '**/roles/data-manager/**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        roleName: 'data-manager',
      },
    },
    // --- Role: L2 Investigator ---
    {
      name: 'L2 Investigator',
      testMatch: '**/roles/l2-investigator/**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        roleName: 'l2-investigator',
      },
    },
    // --- Role: L1 Investigator ---
    {
      name: 'L1 Investigator',
      testMatch: '**/roles/l1-investigator/**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        roleName: 'l1-investigator',
      },
    },
  ],
});
