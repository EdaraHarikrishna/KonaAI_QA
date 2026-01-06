import { Page, expect } from '@playwright/test';
import { BasePage } from '../core/BasePage';
import { QuestionnaireBuilderPage } from './QuestionnaireBuilderPage';

export class SectionPage extends BasePage {
    private qbPage: QuestionnaireBuilderPage;

    constructor(page: Page) {
        super(page);
        this.loadLocators('sectionTab.yml');
        this.qbPage = new QuestionnaireBuilderPage(page);
    }

    public get locatorsPublic() {
        return this.locators;
    }

    async navigateToSections() {
        // Reuse QB navigation
        await this.qbPage.navigateToBuilder();
        // Click Tab
        await this.actions.click(this.locators.navigation.tabSections, 'Sections Tab');
        await this.actions.waitForVisible(this.locators.landing.searchBar, 'Sections Landing');
    }

    // UI Verification
    async verifyTabActive() {
        // Assuming active tab has a specific class like 'active' or 'selected'
        await expect(this.page.locator(this.locators.navigation.tabSections)).toHaveClass(/active|selected/);
    }

    async verifySearchVisible() {
        await expect(this.page.locator(this.locators.landing.searchBar)).toBeVisible();
    }

    async verifyTableColumns() {
        await expect(this.page.locator(this.locators.landing.headerName)).toBeVisible();
        await expect(this.page.locator(this.locators.landing.headerDescription)).toBeVisible();
        await expect(this.page.locator(this.locators.landing.headerCreatedOn)).toBeVisible();
    }

    // Actions
    async clickAddSection() {
        await this.actions.click(this.locators.landing.addSectionButton, 'Add Section Button');
        await this.actions.waitForVisible(this.locators.form.modal, 'Create Section Modal');
    }

    async verifyAddSectionButtonVisible() {
        await expect(this.page.locator(this.locators.landing.addSectionButton)).toBeVisible();
    }

    async searchSection(name: string) {
        await this.actions.fill(this.locators.landing.searchBar, name, 'Search Bar');
        await this.actions.wait(500); // Wait for filter
    }

    async verifySectionInTable(name: string, shouldExist: boolean = true) {
        const row = this.page.locator(`//tr[contains(., '${name}')]`);
        if (shouldExist) {
            await expect(row).toBeVisible();
        } else {
            await expect(row).toBeHidden();
        }
    }

    async clickSectionToPreview(name: string) {
        const row = this.page.locator(`//tr[contains(., '${name}')]`);
        await row.click();
        await this.actions.waitForVisible(this.locators.preview.panel, 'Preview Panel');
    }

    async verifyPreviewDetails(name: string) {
        await expect(this.page.locator(this.locators.preview.title)).toContainText(name);
    }

    // Form
    async fillSectionForm(name: string, description?: string, questionsToSelect?: string[]) {
        if (name) await this.actions.fill(this.locators.form.sectionName, name, 'Section Name');
        if (description) await this.actions.fill(this.locators.form.description, description, 'Description');
        if (questionsToSelect && questionsToSelect.length > 0) {
            for (const q of questionsToSelect) {
                // Click/Focus input to reset or focus
                await this.actions.click(this.locators.form.selectQuestionsInput, 'Select Questions Input');
                await this.actions.fill(this.locators.form.selectQuestionsInput, q, `Search Question: ${q}`);
                await this.actions.wait(500); // Wait for dropdown results

                // Select specific item matching text
                const item = this.page.locator(this.locators.form.selectQuestionsDropdown).locator(`//div[contains(text(), '${q}')]`).first();
                if (await item.isVisible()) {
                    await item.click();
                } else {
                    // Fallback to arrow enter if specific text not found easily
                    await this.page.keyboard.press('ArrowDown');
                    await this.page.keyboard.press('Enter');
                }
                await this.actions.wait(200); // Wait for selection to register
            }
        }
    }

    async clickSave() {
        await this.actions.click(this.locators.form.buttons.save, 'Save Button');
    }

    async verifyValidationError(message: string) {
        // Inline or toast
        const error = this.page.locator(this.locators.messages.validationError).first();
        if (await error.isVisible()) {
            await expect(error).toContainText(message);
        } else {
            await expect(this.page.locator(this.locators.messages.errorToast)).toContainText(message);
        }
    }

    async verifySuccessToast(message: string) {
        await expect(this.page.locator(this.locators.messages.successToast)).toContainText(message);
    }

    async verifyModalLayout() {
        // Layout checking usually done by visual regression, but we can check order of elements if critical
        // Check Name is before Description
        const nameBox = await this.page.locator(this.locators.form.sectionName).boundingBox();
        const descBox = await this.page.locator(this.locators.form.description).boundingBox();
        if (nameBox && descBox) {
            expect(nameBox.y).toBeLessThan(descBox.y);
        }
    }
}
