import { Page, expect } from '@playwright/test';
import { BasePage } from '../../core/BasePage';
import { YamlUtil } from '../../utils/yaml.util';
import { DbUtil } from '../../utils/DbUtil';

export class ProjectLandingPage extends BasePage {
    constructor(page: Page) {
        super(page);
        this.loadLocators('projectManagement/projectLanding.yml');
    }

    public get locatorsPublic() {
        return this.locators;
    }

    async navigateToAllProjects() {
        await this.actions.click(this.locators.navigation.projectsMenu, 'Projects Menu');
        await this.actions.click(this.locators.navigation.allProjects, 'All Projects');
        await this.page.waitForTimeout(1000);
    }

    async switchToListView() {
        if (await this.page.locator(this.locators.controls.listViewBtn).isVisible()) {
            await this.actions.click(this.locators.controls.listViewBtn, 'List View');
        } else {
            await this.actions.click(this.locators.controls.viewToggle, 'Toggle View');
            await this.actions.click(this.locators.controls.listViewBtn, 'List View');
        }
    }

    async switchToTileView() {
        if (await this.page.locator(this.locators.controls.tileViewBtn).isVisible()) {
            await this.actions.click(this.locators.controls.tileViewBtn, 'Tile View');
        } else {
            await this.actions.click(this.locators.controls.viewToggle, 'Toggle View');
            await this.actions.click(this.locators.controls.tileViewBtn, 'Tile View');
        }
    }

    async searchProject(term: string) {
        await this.actions.fill(this.locators.controls.searchBox, term, 'Search Project');
        await this.page.keyboard.press('Enter');
        await this.page.waitForTimeout(1000);
    }

    async applyFilter(type: 'module' | 'status', value: string) {
        await this.actions.click(this.locators.filters.trigger, 'Filters Button');
        const inputLocator = type === 'module' ? this.locators.filters.moduleDropdown : this.locators.filters.statusDropdown;
        await this.page.locator(inputLocator).click();
        await this.page.getByText(value).click();
        await this.actions.click(this.locators.filters.applyBtn, 'Apply Filter');
        await this.page.waitForTimeout(1000);
    }

    async clearFilters() {
        await this.actions.click(this.locators.filters.trigger, 'Filters Button');
        await this.actions.click(this.locators.filters.clearBtn, 'Clear Filters');
    }

    async clickFilterButton() {
        await this.actions.click(this.locators.filters.trigger, 'Filters Button');
    }

    async openActionsMenu(index: number = 0) {
        await this.page.locator(this.locators.grid.actionsMenu).nth(index).click();
    }
}


