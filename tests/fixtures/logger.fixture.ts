import { TestInfo } from '@playwright/test';
import { createTestLogger } from '../utils/logger.util';
import { Logger } from 'winston';

export const loggerFixture = {
    customLogger: async ({ }, use: (r: Logger) => Promise<void>, testInfo: TestInfo) => {
        const fileName = testInfo.file.split(/[\\\/]/).pop()?.split('.')[0] || 'unknown_spec';
        const logger = createTestLogger(testInfo.title, fileName);
        logger.info(`Test Started: ${testInfo.title} [${testInfo.file}]`);
        await use(logger);
        logger.info(`Test Finished: ${testInfo.status}`);
        logger.close();
    }
};

export type LoggerFixture = {
    customLogger: Logger;
};
