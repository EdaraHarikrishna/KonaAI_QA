import { Page, expect } from '@playwright/test';
import { BasePage } from '../../core/BasePage';
import { YamlUtil } from '../../utils/yaml.util';
import { DbUtil } from '../../utils/DbUtil';

export class ClientScreenPage extends BasePage {
    constructor(page: Page) {
        super(page);
        this.loadLocators('organisation/clientScreen.yml');
    }

    public get locatorsPublic() {
        return this.locators;
    }

    async isProjectsMenuVisible(): Promise<boolean> {
        // Checking Clients menu visibility (Reusing name expected by spec)
        const locator = this.page.locator(this.locators.navigation.clientsMenu);
        try {
            return await locator.isVisible();
        } catch {
            return false;
        }
    }

    async navigateToAllClients() {
        await this.actions.click(this.locators.navigation.organisationMenu, 'Organisation Menu');
        await this.actions.click(this.locators.navigation.clientsMenu, 'Clients Menu');
        await this.page.waitForURL(/.*\/clients/);
        this.logger.info('Navigated to All Clients Screen');
    }

    async openClientWorkspace(clientName: string) {
        // Search first (Optional, but good practice)
        await this.actions.fill(this.locators.grid.searchBox, clientName, 'Search Client');
        await this.page.keyboard.press('Enter');
        await this.page.waitForTimeout(1000);

        // Click row/link
        // Assuming partial match or simple locator
        const link = this.page.locator(this.locators.grid.clientNameLink).filter({ hasText: clientName }).first();
        await link.click();
        this.logger.info(`Clicked Client: ${clientName}`);
    }

    async verifyWorkspaceOpen(clientName: string) {
        await expect(this.page.locator(this.locators.workspace.headerTitle)).toContainText(clientName);
        await expect(this.page.locator(this.locators.workspace.leftNav)).toBeVisible();
        this.logger.info(`Verified Workspace Open for: ${clientName}`);
    }

    async verifyAccessDenied() {
        await expect(this.page.locator(this.locators.messages.accessDenied)).toBeVisible();
    }

    async verifyUrlContains(snippet: string) {
        const url = this.page.url();
        expect(url).toContain(snippet);
    }

    async openTab(tabName: keyof typeof this.locators.tabs) {
        await this.actions.click(this.locators.tabs[tabName], `Tab: ${String(tabName)}`);
        await this.page.waitForTimeout(500); // UI transition
    }

    async verifyTabActive(tabName: keyof typeof this.locators.tabs) {
        const tab = this.page.locator(this.locators.tabs[tabName]);
        // Ideally check parent 'active' class
        const parent = tab.locator('..');
        await expect(parent).toHaveClass(/active/);
    }

    async verifySectionVisible(sectionKey: keyof typeof this.locators.sections) {
        await expect(this.page.locator(this.locators.sections[sectionKey])).toBeVisible();
    }

    async clickNewClient() {
        await this.actions.click(this.locators.grid.newClientBtn, 'New Client Button');
    }

    async clickFilters() {
        await this.actions.click(this.locators.grid.filters.trigger, 'Filters Button');
    }

    async clickNextPage() {
        await this.actions.click(this.locators.grid.pagination.next, 'Next Page Button');
    }

    async openConfigTab(tabName: keyof typeof this.locators.configTabs) {
        await this.actions.click(this.locators.configTabs[tabName], `Config Tab: ${String(tabName)}`);
    }
    async searchClients(term: string) {
        await this.actions.fill(this.locators.grid.searchBox, term, 'Search Client');
        await this.page.keyboard.press('Enter');
        await this.page.waitForTimeout(1000);
    }

    async applyFilter(type: 'status' | 'modules' | 'onboarding', value: string) {
        await this.actions.click(this.locators.grid.filters.trigger, 'Filters Button');

        let filterInput;
        if (type === 'status') filterInput = this.locators.grid.filters.status;
        if (type === 'modules') filterInput = this.locators.grid.filters.modules;
        if (type === 'onboarding') filterInput = this.locators.grid.filters.onboarding;

        await this.page.locator(filterInput).click();
        await this.page.getByText(value).click();
        await this.actions.click(this.locators.grid.filters.apply, 'Apply Filter');
    }

    async resetFilters() {
        await this.actions.click(this.locators.grid.filters.trigger, 'Filters Button');
        await this.actions.click(this.locators.grid.filters.reset, 'Reset Filters');
    }
}


