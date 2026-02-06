import { TestInfo } from '@playwright/test';
import { PerformanceTracker } from '../utils/performance.util';

export const performanceFixture = {
    performanceTracker: async ({ }, use: (r: PerformanceTracker) => Promise<void>, testInfo: TestInfo) => {
        const tracker = new PerformanceTracker(testInfo.title);
        await use(tracker);
        tracker.stop();
    }
};

export type PerformanceFixture = {
    performanceTracker: PerformanceTracker;
};
