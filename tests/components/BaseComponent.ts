import { Locator } from '@playwright/test';
import { Logger } from 'winston';

/**
 * Base Component Class
 * All UI components (like Tables, DatePickers, Sidebars) should extend this.
 */
export class BaseComponent {
    protected host: Locator;
    protected logger: Logger;

    constructor(host: Locator, logger: Logger) {
        this.host = host;
        this.logger = logger;
    }

    async isVisible(): Promise<boolean> {
        return await this.host.isVisible();
    }

    async waitForVisible(): Promise<void> {
        await this.host.waitFor({ state: 'visible' });
    }
}
