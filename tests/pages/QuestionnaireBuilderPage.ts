import { Page, expect } from '@playwright/test';
import { BasePage } from '../core/BasePage';

export class QuestionnaireBuilderPage extends BasePage {
    constructor(page: Page) {
        super(page);
        this.loadLocators('questionnaireBuilder.yml');
    }

    public get locatorsPublic() {
        return this.locators;
    }

    // Navigation
    async navigateToBuilder() {
        // Ensuring organisation context if needed, though usually sidebar available
        // await this.actions.click(this.locators.navigation.organisationTab, 'Organisation Tab'); 
        await this.actions.click(this.locators.navigation.sidebarItem, 'Questionnaire Builder Menu');
        await this.actions.waitForVisible(this.locators.landing.title, 'QB Landing Page');
    }

    async verifySidebarVisible(visible: boolean) {
        if (visible) {
            await expect(this.page.locator(this.locators.navigation.sidebarItem)).toBeVisible();
        } else {
            await expect(this.page.locator(this.locators.navigation.sidebarItem)).toBeHidden();
        }
    }

    // Landing Page Actions
    async verifyLandingPageElements() {
        await expect(this.page.locator(this.locators.landing.title)).toBeVisible();
        await expect(this.page.locator(this.locators.landing.searchBar)).toBeVisible();
        await expect(this.page.locator(this.locators.landing.createButton)).toBeVisible();
    }

    async clickCreateQuestionnaire() {
        await this.actions.click(this.locators.landing.createButton, 'Create Questionnaire');
        await this.actions.waitForVisible(this.locators.builder.pageTitle, 'Builder Workspace');
    }

    async searchQuestionnaire(name: string) {
        await this.actions.fill(this.locators.landing.searchBar, name, 'Search Bar');
        await this.page.keyboard.press('Enter');
        await this.actions.wait(1000);
    }

    async clearSearch() {
        await this.actions.clear(this.locators.landing.searchBar, 'Search Bar');
        await this.page.keyboard.press('Enter');
        await this.actions.wait(1000);
    }

    async verifyQuestionnaireInList(name: string, shouldExist: boolean = true) {
        const row = this.page.locator(`//tr[contains(., '${name}')]`);
        if (shouldExist) {
            await expect(row).toBeVisible();
        } else {
            await expect(row).toBeHidden();
        }
    }

    async switchToGrid() {
        await this.actions.click(this.locators.landing.gridViewIcon, 'Grid View');
    }

    async switchToList() {
        await this.actions.click(this.locators.landing.listViewIcon, 'List View');
    }

    async openQuestionnaire(name: string) {
        await this.actions.click(`//a[contains(text(), '${name}')]`, `Open ${name}`);
        await this.actions.waitForVisible(this.locators.builder.pageTitle, 'Workspace');
    }

    // Builder Workspace
    async enterQuestionnaireName(name: string) {
        await this.actions.fill(this.locators.builder.nameInput, name, 'Questionnaire Name');
    }

    async clickSave() {
        await this.actions.click(this.locators.builder.saveButton, 'Save Button');
    }

    async verifyValidationError(message: string) {
        // Could be toast or inline
        // Checking toast first
        const toast = this.page.locator(this.locators.messages.errorToast);
        if (await toast.isVisible()) {
            await expect(toast).toContainText(message);
        } else {
            await expect(this.page.locator(this.locators.messages.validationError)).toContainText(message);
        }
    }

    async clickAddSection() {
        await this.actions.click(this.locators.builder.addSectionButton, 'Add Section Btn');
        await this.actions.waitForVisible(this.locators.modals.title, 'Add Section Modal');
    }

    async selectSectionInModal(sectionName: string) {
        await this.actions.fill(this.locators.modals.sectionSearch, sectionName, 'Section Search');
        await this.actions.wait(500);
        // Click checkbox for specific section
        const checkbox = this.page.locator(`//div[contains(text(), '${sectionName}')]/preceding-sibling::input[@type='checkbox']`);
        await checkbox.check();
    }

    async confirmModalSelection() {
        await this.actions.click(this.locators.modals.selectButton, 'Select Button');
    }

    async verifySectionInPanel(sectionName: string, shouldExist: boolean = true) {
        const section = this.page.locator(this.locators.builder.leftPanel).locator(`text=${sectionName}`);
        if (shouldExist) {
            await expect(section).toBeVisible();
        } else {
            await expect(section).toBeHidden();
        }
    }

    async selectSection(sectionName: string) {
        await this.actions.click(this.page.locator(this.locators.builder.leftPanel).locator(`text=${sectionName}`), 'Select Section');
    }

    async clickAddQuestion() {
        await this.actions.click(this.locators.builder.addQuestionButton, 'Add Question');
        await this.actions.waitForVisible(this.locators.modals.title, 'Add Question Modal');
    }

    async addQuestion(type: string, label: string, options: string[] = []) {
        // Open Custom Dropdown
        await this.actions.click(this.locators.form.questionTypeTrigger, 'Question Type Trigger');
        await this.actions.wait(200);

        // Select Option
        const option = this.page.locator(this.locators.form.questionTypeOption).filter({ hasText: type }).first();
        await option.click();

        await this.actions.fill(this.locators.form.questionText, label, 'Question Label');

        if (options.length > 0) {
            for (const opt of options) {
                // Assuming there's an input for options and an add button
                // Need locators for option input which might be dynamic based on type
                // For now, assuming generic flow if locators exist, else warn
                const optionInput = this.page.locator('//input[@placeholder="Option" or contains(@class, "option-input")]').first();
                const addOptBtn = this.page.locator('//button[contains(text(), "Add Option") or contains(text(), "+")]').first();

                if (await optionInput.isVisible()) {
                    await optionInput.fill(opt);
                    if (await addOptBtn.isVisible()) {
                        await addOptBtn.click();
                    } else {
                        await this.page.keyboard.press('Enter');
                    }
                }
            }
        }
        await this.actions.click(this.locators.form.buttons.save, 'Save Question');
    }

    async verifyQuestionInMainPanel(label: string) {
        await expect(this.page.locator(this.locators.builder.mainPanel)).toContainText(label);
    }

    async clickUndo() {
        await this.actions.click(this.locators.builder.undoButton, 'Undo');
    }

    async clickRedo() {
        await this.actions.click(this.locators.builder.redoButton, 'Redo');
    }

    // Context Menu Actions
    async openContextMenu(name: string) {
        const row = this.page.locator(`//tr[contains(., '${name}')]`);
        await row.locator(this.locators.landing.contextMenu).click();
    }

    async clickRename(newName: string) {
        await this.actions.click(this.locators.landing.menuRename, 'Rename Option');
        await this.actions.fill(this.locators.modals.renameInput, newName, 'Rename Input');
        await this.actions.click(this.locators.modals.confirmButton, 'Save Rename');
    }

    async clickDeletePermanently() {
        await this.actions.click(this.locators.landing.menuDelete, 'Delete Option');
        await this.actions.waitForVisible(this.locators.modals.container, 'Confirmation Dialog');
        await this.actions.click(this.locators.modals.confirmButton, 'Confirm Delete');
    }
    async verifySuccessToast(message: string) {
        if (this.locators.messages && this.locators.messages.successToast) {
            await expect(this.page.locator(this.locators.messages.successToast)).toContainText(message);
        } else {
            await expect(this.page.locator('//div[contains(@class, "toast-success")]')).toContainText(message);
        }
    }
}
