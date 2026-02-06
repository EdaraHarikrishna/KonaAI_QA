import { Page, TestInfo } from '@playwright/test';
import { AccessibilityAnalyzer } from '../utils/Accessibility.util';
import { Logger } from 'winston';

export const accessibilityFixture = {
    accessibility: async ({ page, customLogger }: { page: Page, customLogger: Logger }, use: (r: AccessibilityAnalyzer) => Promise<void>, testInfo: TestInfo) => {
        const analyzer = new AccessibilityAnalyzer(page, testInfo);
        await use(analyzer);
    }
};

export type AccessibilityFixture = {
    accessibility: AccessibilityAnalyzer;
};
