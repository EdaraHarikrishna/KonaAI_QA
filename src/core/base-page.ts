import { Page, Locator, expect } from '@playwright/test';
import { Logger } from 'winston';

/**
 * Base Page Object Model
 * Wraps Playwright actions with automatic logging and error handling.
 * All specific Page Objects should extend this class.
 */
export class BasePage {
    readonly page: Page;
    readonly logger: Logger;
    readonly locators: any;

    constructor(page: Page, logger: Logger, locators?: any) {
        this.page = page;
        this.logger = logger;
        this.locators = locators || {};
    }

    /**
     * Navigates to a URL and logs the action.
     */
    async navigateTo(url: string) {
        await this.testStep(`Navigate to ${url}`, async () => {
            await this.page.goto(url);
        });
    }

    /**
     * Safe click method with logging.
     * @param selector The selector string or Locator object
     * @param name Description of the element for logs
     */
    async click(selector: string, name: string) {
        await this.testStep(`Click '${name}'`, async () => {
            await this.page.click(selector);
        });
    }

    /**
     * Safe fill method with logging.
     * @param selector The selector string
     * @param value The value to type
     * @param name Description of the element for logs
     */
    async fill(selector: string, value: string, name: string) {
        await this.testStep(`Fill '${name}' with "${value}"`, async () => {
            await this.page.fill(selector, value);
        });
    }

    /**
     * Get text content with logging.
     */
    async getText(selector: string, name: string): Promise<string> {
        return await this.testStep(`Get text from '${name}'`, async () => {
            const text = await this.page.innerText(selector);
            this.logger.info(`  -> Retrieved text: "${text}"`);
            return text;
        });
    }

    /**
     * Wrapper for test steps to ensure consistent logging.
     */
    protected async testStep<T>(description: string, action: () => Promise<T>): Promise<T> {
        try {
            this.logger.info(`ACTION: ${description}`);
            return await action();
        } catch (error) {
            this.logger.error(`FAILED: ${description}`);
            this.logger.error(error);
            throw error;
        }
    }
}
