import { Page } from '@playwright/test';
import { Logger } from 'winston';
import { BasePage } from '../../core/base-page';
import { LocatorLoader } from '../../core/locator-loader';

export class ProjectAdminSettingsPage extends BasePage {
    constructor(page: Page, logger: Logger) {
        const locators = LocatorLoader.load('project-admin/settings.yml');
        super(page, logger, locators);
    }

    async goto() {
        await this.navigateTo('/project-admin/settings');
    }

    async updateProjectName(newName: string) {
        await this.fill(this.locators.settingsForm.projectNameInput, newName, 'Project Name Input');
        await this.click(this.locators.settingsForm.saveBtn, 'Save Settings Button');
    }

    async switchToUsersTab() {
        await this.click(this.locators.tabs.users, 'Users Tab');
    }
}
