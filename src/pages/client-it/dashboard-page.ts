import { Page } from '@playwright/test';
import { Logger } from 'winston';
import { BasePage } from '../../core/base-page';
import { LocatorLoader } from '../../core/locator-loader';

export class ClientITDashboardPage extends BasePage {
    constructor(page: Page, logger: Logger) {
        const locators = LocatorLoader.load('client-it/dashboard.yml');
        super(page, logger, locators);
    }

    async goto() {
        await this.navigateTo('/client-it/dashboard');
    }

    async getSystemUptime(): Promise<string> {
        return await this.getText(this.locators.systemStatus.uptime, 'System Uptime');
    }

    async clickAddUser() {
        await this.click(this.locators.userManagement.addUserBtn, 'Add User Button');
    }
}
