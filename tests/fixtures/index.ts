import { test as base } from '@playwright/test';
import { loggerFixture, LoggerFixture } from './logger.fixture';
import { performanceFixture, PerformanceFixture } from './performance.fixture';
import { accessibilityFixture, AccessibilityFixture } from './accessibility.fixture';
import { networkFixture, NetworkFixture } from './network.fixture';
import { authFixture, AuthFixture } from './auth.fixture';

export type Fixtures = LoggerFixture & PerformanceFixture & AccessibilityFixture & NetworkFixture & AuthFixture;

export const test = base.extend<Fixtures>({
    ...loggerFixture,
    ...performanceFixture,
    ...accessibilityFixture,
    ...networkFixture,
    ...authFixture,
});

export { expect } from '@playwright/test';
