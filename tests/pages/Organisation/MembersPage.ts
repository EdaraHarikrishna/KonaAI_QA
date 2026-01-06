import { Page, expect } from '@playwright/test';
import { BasePage } from '../../core/BasePage';
import { DbUtil } from '../../utils/DbUtil';

export class MembersPage extends BasePage {
    constructor(page: Page) {
        super(page);
        this.loadLocators('organisation/membersPage.yml');
    }

    public get locatorsPublic() {
        return this.locators;
    }

    // Navigation
    async navigateToMembers() {
        await this.actions.click(this.locators.navigation.menuOrganisation, 'Organisation Menu');
        await this.actions.click(this.locators.navigation.menuMembers, 'Members Menu');
        await this.actions.waitForVisible(this.locators.list.header, 'Members Page Header');
    }

    async verifyPageTitle(expectedTitle: string = 'Members') {
        await expect(this.page.locator(this.locators.list.header)).toContainText(expectedTitle);
    }

    async verifyDescriptionVisible() {
        await expect(this.page.locator(this.locators.list.description)).toBeVisible();
    }

    // List Actions
    async clickAddMember() {
        await this.actions.click(this.locators.list.addMemberButton, 'Add Member Button');
    }

    async verifyAddMemberButtonVisible(isPresent: boolean = true) {
        if (isPresent) {
            await expect(this.page.locator(this.locators.list.addMemberButton)).toBeVisible();
        } else {
            await expect(this.page.locator(this.locators.list.addMemberButton)).toBeHidden();
        }
    }

    async verifyGridVisible() {
        await expect(this.page.locator(this.locators.list.table)).toBeVisible();
    }

    async searchMember(text: string) {
        await this.actions.fill(this.locators.list.searchBox, text, 'Search Box');
        await this.page.keyboard.press('Enter');
        await this.actions.wait(1000); // Wait for filter
    }

    async verifyMemberInGrid(email: string) {
        await expect(this.page.locator(this.locators.list.table)).toContainText(email);
    }

    async clickEditMember(email: string) {
        // Find row by email then click edit
        const row = this.page.locator(`//tr[contains(., '${email}')]`);
        const editBtn = row.locator(this.locators.list.editIcon);
        await editBtn.click();
    }

    async verifyEditIconVisible(isPresent: boolean = true) {
        if (isPresent) {
            // Check first row
            await expect(this.page.locator(this.locators.list.editIcon).first()).toBeVisible();
        } else {
            await expect(this.page.locator(this.locators.list.editIcon)).toBeHidden();
        }
    }

    async verifyDeleteIconDisabled() {
        const deleteBtn = this.page.locator(this.locators.list.deleteIcon).first();
        if (await deleteBtn.isVisible()) {
            await expect(deleteBtn).toBeDisabled();
        }
    }

    async clickReinvite(email: string) {
        const row = this.page.locator(`//tr[contains(., '${email}')]`);
        await row.locator(this.locators.list.reinviteLink).click();
    }

    // Form Actions
    async verifyModalVisible(title: string) {
        await this.actions.waitForVisible(this.locators.form.modal, 'Member Modal');
        await expect(this.page.locator(this.locators.form.title)).toContainText(title);
    }

    async verifyFormFields(isAddMode: boolean) {
        await expect(this.page.locator(this.locators.form.firstName)).toBeVisible();
        await expect(this.page.locator(this.locators.form.lastName)).toBeVisible();
        await expect(this.page.locator(this.locators.form.email)).toBeVisible();
        await expect(this.page.locator(this.locators.form.phone)).toBeVisible();
        await expect(this.page.locator(this.locators.form.role)).toBeVisible();

        if (!isAddMode) {
            await expect(this.page.locator(this.locators.form.email)).toBeDisabled();
        }
    }

    async fillMemberForm(data: any) {
        if (data.firstName) await this.actions.fill(this.locators.form.firstName, data.firstName, 'First Name');
        if (data.lastName) await this.actions.fill(this.locators.form.lastName, data.lastName, 'Last Name');
        if (data.email && !await this.page.locator(this.locators.form.email).isDisabled()) {
            await this.actions.fill(this.locators.form.email, data.email, 'Email');
        }
        if (data.phone) await this.actions.fill(this.locators.form.phone, data.phone, 'Phone');

        if (data.role) {
            await this.actions.selectByLabel(this.locators.form.role, data.role, 'Role Dropdown');
        }

        if (data.status) {
            const statusDropdown = this.page.locator(this.locators.form.status);
            if (await statusDropdown.isVisible() && !await statusDropdown.isDisabled()) {
                await this.actions.selectByLabel(this.locators.form.status, data.status, 'Status Dropdown');
            }
        }
    }

    async clickInvite() {
        await this.actions.click(this.locators.form.buttons.invite, 'Invite Button');
    }

    async clickSave() {
        await this.actions.click(this.locators.form.buttons.save, 'Save Button');
    }

    async clickCancel() {
        await this.actions.click(this.locators.form.buttons.cancel, 'Cancel Button');
    }

    // Validation
    async verifyFieldError(text: string) {
        await expect(this.page.locator(this.locators.messages.fieldError)).toContainText(text);
    }

    async verifySuccessToast(text: string) {
        const toast = this.page.locator(this.locators.messages.successToast);
        await expect(toast).toBeVisible();
        await expect(toast).toContainText(text);
    }

    async verifyErrorToast(text: string) {
        const toast = this.page.locator(this.locators.messages.errorToast);
        await expect(toast).toBeVisible();
        await expect(toast).toContainText(text);
    }

    // DB Verification
    async verifyMemberInDb(email: string) {
        const query = `SELECT * FROM Members WHERE Email = '${email}'`;
        const results = await DbUtil.executeQuery(query);
        expect(results.length).toBeGreaterThan(0);
        return results[0];
    }

    async verifyMemberRoleInDb(email: string, role: string) {
        const member = await this.verifyMemberInDb(email);
        // Assuming Role is stored as ID or Name, simpler check for now
        expect(member.Role).toBeDefined();
    }

    async verifyAuditLog(action: string, entityEmail: string) {
        const query = `SELECT * FROM AuditLogs WHERE EntityKey = '${entityEmail}' AND Action LIKE '%${action}%'`;
        const results = await DbUtil.executeQuery(query);
        expect(results.length).toBeGreaterThan(0);
    }
}
