import { Page } from '@playwright/test';
import { Logger } from 'winston';
import { BasePage } from '../../core/base-page';
import { LocatorLoader } from '../../core/locator-loader';

export class ClientAdminOverviewPage extends BasePage {
    constructor(page: Page, logger: Logger) {
        const locators = LocatorLoader.load('client-admin/overview.yml');
        super(page, logger, locators);
    }

    async goto() {
        await this.navigateTo('/client-admin/overview');
    }

    async generateReport() {
        await this.click(this.locators.reports.generateBtn, 'Generate Report Button');
    }

    async getProjectCount(): Promise<number> {
        return await this.testStep('Count Projects', async () => {
            return await this.page.locator(this.locators.projectList.item).count();
        });
    }
}
