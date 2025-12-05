import { Page } from '@playwright/test';
import { Logger } from 'winston';
import { BasePage } from '../../core/base-page';
import { LocatorLoader } from '../../core/locator-loader';

export class L1AlertsPage extends BasePage {
    constructor(page: Page, logger: Logger) {
        const locators = LocatorLoader.load('l1-investigator/alerts.yml');
        super(page, logger, locators);
    }

    async goto() {
        await this.navigateTo('/alerts/my-alerts');
    }

    async filterBySeverity(severity: string) {
        await this.testStep(`Filter by severity: ${severity}`, async () => {
            await this.page.selectOption(this.locators.filters.severityDropdown, severity);
        });
    }

    async selectFirstAlert() {
        // Construct selector for the checkbox in the first row
        const firstCheckbox = `${this.locators.alertTable.row}:first-child ${this.locators.alertTable.checkbox}`;
        await this.click(firstCheckbox, 'First Alert Checkbox');
    }
}
