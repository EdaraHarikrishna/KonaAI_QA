import { Page } from '@playwright/test';
import { Logger } from 'winston';
import { BasePage } from '../../core/base-page';
import { LocatorLoader } from '../../core/locator-loader';

export class DataManagerImportPage extends BasePage {
    constructor(page: Page, logger: Logger) {
        const locators = LocatorLoader.load('data-manager/data-import.yml');
        super(page, logger, locators);
    }

    async goto() {
        await this.navigateTo('/data-manager/import');
    }

    async uploadFile(filePath: string) {
        await this.testStep(`Upload file: ${filePath}`, async () => {
            // Note: This assumes the input type='file' is hidden or handled by the selectFileBtn
            // Standard Playwright file upload often targets the input directly
            const fileInput = this.page.locator('input[type="file"]');
            await fileInput.setInputFiles(filePath);
        });
    }

    async getLatestJobStatus(): Promise<string> {
        // Simplified: getting the first row's status
        const firstRowStatus = `${this.locators.importTable.row}:first-child ${this.locators.importTable.status}`;
        return await this.getText(firstRowStatus, 'Latest Job Status');
    }
}
