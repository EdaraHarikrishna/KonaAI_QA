import { test as base, Page, BrowserContext } from '@playwright/test';
import { AuthManager, UserRole } from './AuthManager';
import { BrowserManager } from './BrowserManager';
import { createTestLogger, logger as defaultLogger } from '../utils/logger.util';
import { PerformanceTracker } from '../utils/performance.util';
import { Logger } from 'winston';
import * as path from 'path';
import * as fs from 'fs';

type MyFixtures = {
  customLogger: Logger;
  performanceTracker: PerformanceTracker;
  auth: {
    loginAs: (role: UserRole) => Promise<Page>;
    getCreds: (role: UserRole) => { username: string, password: string };
  };
};

export const test = base.extend<MyFixtures>({
  customLogger: async ({}, use, testInfo) => {
    // Extract filename from path (e.g. "path/to/spec.ts" -> "spec")
    const fileName = testInfo.file.split(/[\\\/]/).pop()?.split('.')[0] || 'unknown_spec';
    
    // Pass filename to logger factory if that's the desired strategy 
    // OR create a logger that writes to a file named after the spec.
    const logger = createTestLogger(testInfo.title, fileName);
    
    logger.info(`Test Started: ${testInfo.title} [${testInfo.file}]`);
    await use(logger);
    logger.info(`Test Finished: ${testInfo.status}`);
    logger.close(); 
  },

  performanceTracker: async ({}, use, testInfo) => {
    // Create performance tracker for this test
    const tracker = new PerformanceTracker(testInfo.title);
    
    await use(tracker);
    
    // Stop tracking and generate report
    tracker.stop();
  },

  auth: async ({ browser, customLogger }, use) => {
    const contexts: BrowserContext[] = [];

    await use({
      loginAs: async (role: UserRole) => {
        const context = await BrowserManager.createContext(browser);
        contexts.push(context);
        const page = await BrowserManager.createPage(context);
        
        // Attach logger to page for BasePage to consume
        (page as any).logger = customLogger;
        
        customLogger.info(`Logging in as ${role}`);
        await AuthManager.loginAs(page, role);
        return page;
      },
      getCreds: (role: UserRole) => {
        return AuthManager.getCredentials(role);
      }
    });

    for (const context of contexts) {
      await context.close();
    }
  },
});

export { expect } from '@playwright/test';
