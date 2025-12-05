import { Page } from '@playwright/test';
import { LocatorLoader } from '../../core/locator-loader';
import { BasePage } from '../../core/base-page';
import { Logger } from 'winston';

export class AllProjectsPage extends BasePage {
    constructor(page: Page, logger: Logger) {
        // Load locators first
        const locators = LocatorLoader.load('instance-admin/all-projects.yml');
        // Pass to BasePage
        super(page, logger, locators);
    }

    /**
     * Navigates to the All Projects page.
     */
    async goto() {
        await this.navigateTo('/projects');
    }

    async searchProject(name: string) {
        await this.fill(this.locators.searchBar, name, 'Search Bar');
        await this.page.press(this.locators.searchBar, 'Enter');
    }

    async clickCreateProject() {
        await this.click(this.locators.createProjectBtn, 'Create Project Button');
    }

    async getProjectStatus(projectName: string): Promise<string> {
        // Complex logic can still use raw Playwright if needed, or we can wrap it
        const rowSelector = this.locators.projectTable.row;
        // We can't easily use BasePage wrappers for chained locators yet without more complex logic,
        // so we mix and match.
        this.logger.info(`Finding status for project: ${projectName}`);
        const row = this.page.locator(rowSelector).filter({ hasText: projectName });
        return await row.locator(this.locators.projectTable.statusCell).innerText();
    }
}
