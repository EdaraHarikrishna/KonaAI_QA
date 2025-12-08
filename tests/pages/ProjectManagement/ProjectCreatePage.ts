import { Page, expect } from '@playwright/test';
import { BasePage } from '../../core/BasePage';
import { YamlUtil } from '../../utils/yaml.util';
import { DbUtil } from '../../utils/DbUtil';

export class ProjectCreatePage extends BasePage {
    constructor(page: Page) {
        super(page);
        this.loadLocators('projectManagement/projectCreate.yml');
    }

    public get locatorsPublic() {
        return this.locators;
    }

    async navigateToProjects() {
        await this.actions.click(this.locators.navigation.projectsMenu, 'Projects Menu');
    }

    async isProjectsMenuVisible(): Promise<boolean> {
        const locator = this.page.locator(this.locators.navigation.projectsMenu);
        try {
            await locator.waitFor({ state: 'visible', timeout: 5000 });
            return await locator.isVisible();
        } catch (error) {
            return false;
        }
    }

    async clickCreateProject() {
        await this.actions.click(this.locators.buttons.createProject, 'Create Project Button');
    }

    async submitCreateProject() {
        await this.actions.click(this.locators.buttons.submit, 'Submit Project Button');
        this.logger.info('Clicked Submit button');
    }

    async clickCancel() {
        await this.actions.click(this.locators.buttons.cancel, 'Cancel Button');
        this.logger.info('Clicked Cancel button');
    }

    async verifyValidationError(message: string) {
        await expect(this.page.locator(this.locators.messages.validationError)).toContainText(message);
        this.logger.info(`Verified Validation Error: ${message}`);
    }

    async isCreateProjectButtonVisible(): Promise<boolean> {
        const locator = this.page.locator(this.locators.buttons.createProject);
        try {
            return await locator.isVisible();
        } catch (error) {
            return false;
        }
    }

    async verifyCreateProjectButtonHidden() {
        const locator = this.page.locator(this.locators.buttons.createProject);
        await expect(locator, 'Create Project button should NOT be visible').toBeHidden();
        this.logger.info('Verified: Create Project button is hidden');
    }

    async verifyCreateProjectPopup() {
        await this.actions.waitForVisible(this.locators.popup.createProjectTitle, 'Create Project Popup');
        await expect(this.page.locator(this.locators.popup.createProjectTitle)).toBeVisible();
        this.logger.info('Create Project popup is visible');
    }

    async verifyAllFieldsPresent() {
        this.logger.info('Verifying all form fields are present...');

        // Verify input fields
        await expect(this.page.locator(this.locators.fields.projectName)).toBeVisible();
        await expect(this.page.locator(this.locators.fields.projectScope)).toBeVisible();
        await expect(this.page.locator(this.locators.fields.startDate)).toBeVisible();
        await expect(this.page.locator(this.locators.fields.endDate)).toBeVisible();

        // Verify dropdowns
        await expect(this.page.locator(this.locators.dropdowns.auditResponsibility)).toBeVisible();
        await expect(this.page.locator(this.locators.dropdowns.riskArea)).toBeVisible();
        await expect(this.page.locator(this.locators.dropdowns.country)).toBeVisible();
        await expect(this.page.locator(this.locators.dropdowns.businessUnit)).toBeVisible();
        await expect(this.page.locator(this.locators.dropdowns.businessDepartment)).toBeVisible();

        // Verify module radio buttons
        await expect(this.page.locator(this.locators.modules.pci)).toBeVisible();
        await expect(this.page.locator(this.locators.modules.soc)).toBeVisible();
        await expect(this.page.locator(this.locators.modules.tms)).toBeVisible();

        // Verify buttons
        await expect(this.page.locator(this.locators.buttons.clear)).toBeVisible();

        this.logger.info('All form fields are present and visible');
    }

    async fillProjectName(projectName: string) {
        await this.actions.fill(this.locators.fields.projectName, projectName, 'Project Name');
    }

    async selectAuditResponsibility(value: string) {
        await this.actions.selectByLabel(this.locators.dropdowns.auditResponsibility, value, 'Audit Responsibility');
    }

    async selectRiskArea(value: string) {
        await this.actions.selectByLabel(this.locators.dropdowns.riskArea, value, 'Risk Area');
    }

    async fillProjectScope(scope: string) {
        await this.actions.fill(this.locators.fields.projectScope, scope, 'Project Scope');
    }

    async fillStartDate(date: string) {
        // Format: dd-mm-yyyy
        await this.actions.fill(this.locators.fields.startDate, date, 'Start Date');
    }

    async fillEndDate(date: string) {
        // Format: dd-mm-yyyy
        await this.actions.fill(this.locators.fields.endDate, date, 'End Date');
    }

    async selectModule(module: 'pci' | 'soc' | 'tms') {
        const moduleLocator = this.locators.modules[module];
        await this.actions.click(moduleLocator, `Module: ${module.toUpperCase()}`);
    }

    async selectCountry(value: string) {
        await this.page.locator(this.locators.dropdowns.country).selectOption(value);
        this.logger.info(`Selected Country: ${value}`);
    }

    async selectBusinessUnit(value: string) {
        await this.page.locator(this.locators.dropdowns.businessUnit).selectOption(value);
        this.logger.info(`Selected Business Unit: ${value}`);
    }

    async selectBusinessDepartment(value: string) {
        await this.page.locator(this.locators.dropdowns.businessDepartment).selectOption(value);
        this.logger.info(`Selected Business Department: ${value}`);
    }

    async clickClear() {
        await this.actions.click(this.locators.buttons.clear, 'Clear Button');
    }

    async verifyFieldsCleared() {
        this.logger.info('Verifying all fields are cleared...');

        // Verify input fields are empty
        await expect(this.page.locator(this.locators.fields.projectName)).toHaveValue('');
        await expect(this.page.locator(this.locators.fields.projectScope)).toHaveValue('');
        await expect(this.page.locator(this.locators.fields.startDate)).toHaveValue('');
        await expect(this.page.locator(this.locators.fields.endDate)).toHaveValue('');

        this.logger.info('All fields are cleared successfully');
    }

    async fillCompleteProjectForm(projectData: {
        projectName: string;
        auditResponsibility: string;
        riskArea: string;
        projectScope: string;
        startDate: string;
        endDate: string;
        module: 'pci' | 'soc' | 'tms';
        country: string;
        businessUnit: string;
        businessDepartment: string;
    }) {
        this.logger.info('Starting complete project form fill process...');

        this.logger.info('Step 1: Filling Project Name');
        await this.fillProjectName(projectData.projectName);

        this.logger.info('Step 2: Selecting Audit Responsibility');
        await this.selectAuditResponsibility(projectData.auditResponsibility);

        this.logger.info('Step 3: Selecting Risk Area');
        await this.selectRiskArea(projectData.riskArea);

        this.logger.info('Step 4: Filling Project Scope');
        await this.fillProjectScope(projectData.projectScope);

        this.logger.info('Step 5: Filling Start Date');
        await this.fillStartDate(projectData.startDate);

        this.logger.info('Step 6: Filling End Date');
        await this.fillEndDate(projectData.endDate);

        this.logger.info('Step 7: Selecting Module');
        await this.selectModule(projectData.module);

        this.logger.info('Step 8: Selecting Country');
        await this.selectCountry(projectData.country);

        this.logger.info('Step 9: Selecting Business Unit');
        await this.selectBusinessUnit(projectData.businessUnit);

        this.logger.info('Step 10: Selecting Business Department');
        await this.selectBusinessDepartment(projectData.businessDepartment);

        this.logger.info('Project form filled successfully - all steps completed');
    }

    // Toast Message Verification
    async verifyToastMessage(expectedText: string) {
        await this.actions.waitForVisible(this.locators.messages.toastSuccess, 'Success Toast');
        const toastText = await this.page.textContent(this.locators.messages.toastText);
        expect(toastText).toContain(expectedText);
        this.logger.info(`Verified Toast Message: ${toastText}`);
    }

    async verifyToastDisappears() {
        await expect(this.page.locator(this.locators.messages.toastSuccess)).toBeHidden({ timeout: 10000 });
        this.logger.info('Verified Toast Message disappeared');
    }

    async closeToastMessage() {
        await this.actions.click(this.locators.messages.toastCloseIcon, 'Toast Close Icon');
        await expect(this.page.locator(this.locators.messages.toastSuccess)).toBeHidden();
    }

    async verifyToastError(expectedText: string) {
        await this.actions.waitForVisible(this.locators.messages.toastError, 'Error Toast');
        const toastText = await this.page.textContent(this.locators.messages.toastText);
        expect(toastText).toContain(expectedText);
    }

    // Project Grid Verification
    async searchProject(projectName: string) {
        await this.actions.fill(this.locators.grid.searchBox, projectName, 'Project Search Box');
        await this.page.keyboard.press('Enter');
        await this.page.waitForTimeout(2000); // Wait for search results
    }

    async verifyProjectCreated(projectName: string, status: string = 'Pending') {
        await this.searchProject(projectName);

        // Verify File
        const tileLocator = this.page.locator(this.locators.grid.projectTile).first();
        await expect(tileLocator).toBeVisible();

        // Verify Title
        const titleLocator = tileLocator.locator(this.locators.grid.projectTitle);
        await expect(titleLocator).toContainText(projectName);

        // Verify Status
        const statusLocator = tileLocator.locator(this.locators.grid.projectStatus);
        await expect(statusLocator).toContainText(status);

        this.logger.info(`Verified Project created: ${projectName} with status ${status}`);
    }

    // Functional Verification Helpers
    async isCreateProjectPopupHidden(): Promise<boolean> {
        const locator = this.page.locator(this.locators.popup.createProjectTitle);
        await expect(locator).toBeHidden();
        return true;
    }

    async getToastSuccessCount(): Promise<number> {
        return await this.page.locator(this.locators.messages.toastSuccess).count();
    }
}


