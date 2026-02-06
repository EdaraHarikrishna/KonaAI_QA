import { test as base, Page, BrowserContext } from '@playwright/test';
import { AuthManager, UserRole } from '@core/AuthManager';
import { BrowserManager } from '@core/BrowserManager';
import { createTestLogger } from '@utils/logger.util';
import { PerformanceTracker } from '@utils/performance.util';
import { Logger } from 'winston';

import { AccessibilityAnalyzer } from '@utils/Accessibility.util';
import { NetworkManager } from '@utils/NetworkManager';
import { ApiTestGenerator } from '../utils/generators/ApiTestGenerator';

type MyFixtures = {
  customLogger: Logger;
  performanceTracker: PerformanceTracker;
  accessibility: AccessibilityAnalyzer;
  network: NetworkManager;
  auth: {
    loginAs: (role: UserRole) => Promise<Page>;
    getCreds: (role: UserRole) => { username: string, password: string };
  };
};

export const test = base.extend<MyFixtures>({
  customLogger: async ({ }, use, testInfo) => {
    const fileName = testInfo.file.split(/[\\\/]/).pop()?.split('.')[0] || 'unknown_spec';
    const logger = createTestLogger(testInfo.title, fileName);
    logger.info(`Test Started: ${testInfo.title} [${testInfo.file}]`);
    await use(logger);
    logger.info(`Test Finished: ${testInfo.status}`);
    logger.close();
  },

  performanceTracker: async ({ }, use, testInfo) => {
    const tracker = new PerformanceTracker(testInfo.title);
    await use(tracker);
    tracker.stop();
  },

  accessibility: async ({ page, customLogger }, use, testInfo) => {
    const analyzer = new AccessibilityAnalyzer(page, testInfo);
    await use(analyzer);
  },

  network: [async ({ page }, use, testInfo) => {
    const networkManager = new NetworkManager(page);
    await networkManager.startCapturing();

    await use(networkManager);

    // After Test: Generate API Tests
    const captured = networkManager.getCapturedRequests();
    if (captured.length > 0) {
      console.log(`[AutoApi] Captured ${captured.length} requests for ${testInfo.title}`);

      // Dynamic Generation
      const generator = new ApiTestGenerator(captured, testInfo.file);
      const generatedFile = await generator.generate();

      if (generatedFile) {
        testInfo.annotations.push({ type: 'generated_api_test', description: generatedFile });
      }
    }
  }, { auto: true }],

  auth: async ({ browser, customLogger }, use) => {
    const contexts: BrowserContext[] = [];

    await use({
      loginAs: async (role: UserRole) => {
        const context = await BrowserManager.createContext(browser);
        contexts.push(context);
        const page = await BrowserManager.createPage(context);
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
