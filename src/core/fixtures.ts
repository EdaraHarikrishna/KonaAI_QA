import { test as base } from '@playwright/test';
import { createLogger } from './logger';
import { Logger } from 'winston';

// Declare the types of your fixtures.
export type TestOptions = {
    logger: Logger;
    roleName: string; // Can be overridden in projects
};

/**
 * Custom Test Fixture
 * Automatically provides a logger instance for every test.
 * This removes the need to manually create a logger in every spec file.
 */
export const test = base.extend<TestOptions>({
    // Default role name, can be overridden by project config or test.use()
    roleName: ['default-role', { option: true }],

    logger: async ({ roleName }, use) => {
        const logger = createLogger(roleName);
        await use(logger);
    },
});

export { expect } from '@playwright/test';
