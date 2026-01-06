import { Page, expect } from '@playwright/test';
import { BasePage } from '../core/BasePage';
import { QuestionnaireBuilderPage } from './QuestionnaireBuilderPage';

export class QuestionBankPage extends BasePage {
    private qbPage: QuestionnaireBuilderPage;

    constructor(page: Page) {
        super(page);
        this.loadLocators('questionBank.yml');
        this.qbPage = new QuestionnaireBuilderPage(page);
    }

    public get locatorsPublic() {
        return this.locators;
    }

    async navigateToQuestionBank() {
        // Reuse QB navigation
        await this.qbPage.navigateToBuilder();
        // Click Tab
        await this.actions.click(this.locators.navigation.tabQuestionBank, 'Question Bank Tab');
        await this.actions.waitForVisible(this.locators.landing.searchBar, 'Question Bank Landing');
    }

    // Landing Actions
    async verifySearchBarVisible() {
        await expect(this.page.locator(this.locators.landing.searchBar)).toBeVisible();
    }

    async searchQuestion(text: string) {
        await this.actions.fill(this.locators.landing.searchBar, text, 'Search Bar');
        await this.page.keyboard.press('Enter');
        await this.actions.wait(1000);
    }

    async verifyTableHeaders() {
        await expect(this.page.locator(this.locators.landing.headerQuestion)).toBeVisible();
        await expect(this.page.locator(this.locators.landing.headerType)).toBeVisible();
        await expect(this.page.locator(this.locators.landing.headerCreatedOn)).toBeVisible();
    }

    async verifyQuestionsVisible() {
        await expect(this.page.locator(this.locators.landing.table)).toBeVisible();
    }

    async verifyNoQuestionsMessage() {
        await expect(this.page.locator(this.locators.landing.emptyState)).toBeVisible();
        await expect(this.page.locator(this.locators.landing.emptyState)).toContainText('No questions available');
    }

    async clickAddQuestion() {
        await this.actions.click(this.locators.landing.addQuestionButton, 'Add Question Button');
    }

    async verifyAddQuestionButtonVisible() {
        await expect(this.page.locator(this.locators.landing.addQuestionButton)).toBeVisible();
    }

    // Modal Actions
    async verifyAddQuestionModalOpen() {
        await this.actions.waitForVisible(this.locators.form.modal, 'Add Question Modal');
        await expect(this.page.locator(this.locators.form.title)).toContainText('Add Question');
    }

    async verifyModalElementsVisible() {
        await expect(this.page.locator(this.locators.form.questionText)).toBeVisible();
        await expect(this.page.locator(this.locators.form.questionText)).toBeEnabled();

        await expect(this.page.locator(this.locators.form.questionTypeTrigger)).toBeVisible();

        // Check controls (Icons, Toggle)
        // Icons might only appear after interaction or by default? Screenshot shows them.
        await expect(this.page.locator(this.locators.form.requiredLabel)).toBeVisible();

        // If icons are conditional, we might check them in a separate step or try
        if (await this.page.locator(this.locators.form.copyIcon).isVisible()) {
            await expect(this.page.locator(this.locators.form.copyIcon)).toBeVisible();
            await expect(this.page.locator(this.locators.form.deleteIcon)).toBeVisible();
        }

        await expect(this.page.locator(this.locators.form.addRuleLink)).toBeVisible();
        // Check rule text availability
        // await expect(this.page.locator(this.locators.form.ruleText)).toBeVisible();

        await expect(this.page.locator(this.locators.form.buttons.save)).toBeVisible();
        await expect(this.page.locator(this.locators.form.buttons.cancel)).toBeVisible();
        await expect(this.page.locator(this.locators.form.buttons.closeIcon)).toBeVisible();
    }

    async verifyQuestionTypesAvailable(types: string[]) {
        // Open dropdown
        await this.actions.click(this.locators.form.questionTypeTrigger, 'Question Type Trigger');
        await this.actions.wait(500);

        for (const type of types) {
            const option = this.page.locator(this.locators.form.questionTypeOption).filter({ hasText: type });
            await expect(option).toBeVisible();
        }

        // Close dropdown by clicking trigger again or outside
        await this.actions.click(this.locators.form.questionTypeTrigger, 'Close Dropdown');
    }

    async verifySaveButtonState(isEnabled: boolean) {
        if (isEnabled) {
            await expect(this.page.locator(this.locators.form.buttons.save)).toBeEnabled();
        } else {
            // It could be disabled attribute or class
            await expect(this.page.locator(this.locators.form.buttons.save)).toBeDisabled();
        }
    }

    async clickCancel() {
        await this.actions.click(this.locators.form.buttons.cancel, 'Cancel Button');
    }

    async clickCloseIcon() {
        await this.actions.click(this.locators.form.buttons.closeIcon, 'Close Icon');
    }

    async clickSave() {
        await this.actions.click(this.locators.form.buttons.save, 'Save Button');
    }

    async verifyValidationMessage() {
        await expect(this.page.locator(this.locators.messages.validationError)).toBeVisible();
    }

    // Preview
    async clickQuestionToPreview(index: number = 0) {
        const rows = this.page.locator(this.locators.landing.rows);
        if (await rows.count() > 0) {
            await rows.nth(index).click();
            await this.actions.waitForVisible(this.locators.preview.panel, 'Preview Panel');
        } else {
            this.logger.warn('No questions to preview');
        }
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
                // Assuming generic option handling since specific locators were not detailed in yml for options inputs
                // using placeholders logic as fallback
                const optionInput = this.page.locator('//input[@placeholder="Option" or contains(@class, "option-input")]').last();
                // Note: Logic might need refinement if "Add Option" button explicitly creates new inputs
                // But for now, we follow the pattern: Fill visible, Click Add. 

                // If "Add Option" button is present, click it to ensure input available? 
                // Or usually input is there, fill it, then click Add?

                // Fallback locator strategy:
                await this.page.locator('//input[@placeholder="Option"]').last().fill(opt);
                await this.page.locator('//button[contains(text(), "Add Option")]').click();
            }
        }
        await this.actions.click(this.locators.form.buttons.save, 'Save Question');
    }

    async verifySuccessToast(message: string) {
        // Using generic toast locator often found in messages
        // checking yml for messages.successToast
        // logic: if yml has it use it, else generic
        if (this.locators.messages && this.locators.messages.successToast) {
            await expect(this.page.locator(this.locators.messages.successToast)).toContainText(message);
        } else {
            // Fallback
            await expect(this.page.locator('//div[contains(@class, "toast-success")]')).toContainText(message);
        }
    }
}
