import { Page, expect } from '@playwright/test';
import { BasePage } from '../../core/BasePage';
import { DbUtil } from '../../utils/DbUtil';

export class UsersPage extends BasePage {
    constructor(page: Page) {
        super(page);
        this.loadLocators('organisation/usersPage.yml');
    }

    public get locatorsPublic() {
        return this.locators;
    }

    // Navigation
    async navigateToUsers() {
        await this.actions.click(this.locators.navigation.menuOrganisation, 'Organisation Menu');
        await this.actions.click(this.locators.navigation.menuUsers, 'Users Menu');
        await this.actions.waitForVisible(this.locators.list.header, 'Users Page Header');
    }

    async verifyTabVisible(isVisible: boolean) {
        if (isVisible) {
            await expect(this.page.locator(this.locators.navigation.menuUsers)).toBeVisible();
        } else {
            await expect(this.page.locator(this.locators.navigation.menuUsers)).toBeHidden();
        }
    }

    // List Actions
    async clickAddUser() {
        await this.actions.click(this.locators.list.addUserButton, 'Add User Button');
    }

    async searchUser(text: string) {
        await this.actions.fill(this.locators.list.searchBox, text, 'Search Box');
        await this.page.keyboard.press('Enter');
        await this.actions.wait(1000); // Wait for filter
    }

    async filterByStatus(status: 'Active' | 'Inactive' | 'Pending Invite') {
        await this.actions.selectByLabel(this.locators.list.statusFilter, status, 'Status Filter');
        await this.actions.wait(1000);
    }

    async verifyUserInGrid(email: string, shouldBeVisible: boolean = true) {
        if (shouldBeVisible) {
            await expect(this.page.locator(this.locators.list.table)).toContainText(email);
        } else {
            await expect(this.page.locator(this.locators.list.table)).not.toContainText(email);
        }
    }

    async clickEditUser(email: string) {
        const row = this.page.locator(`//tr[contains(., '${email}')]`);
        await row.locator(this.locators.list.editIcon).click();
    }

    async clickDeactivateUser(email: string) {
        const row = this.page.locator(`//tr[contains(., '${email}')]`);
        await row.locator(this.locators.list.deactivateIcon).click();
    }

    async clickReactivateUser(email: string) {
        const row = this.page.locator(`//tr[contains(., '${email}')]`);
        await row.locator(this.locators.list.reactivateIcon).click();
    }

    async verifyReactivateVisible(email: string) {
        const row = this.page.locator(`//tr[contains(., '${email}')]`);
        await expect(row.locator(this.locators.list.reactivateIcon)).toBeVisible();
    }

    async clickResendInvite(email: string) {
        const row = this.page.locator(`//tr[contains(., '${email}')]`);
        await row.locator(this.locators.list.resendInviteLink).click();
    }

    // Form Actions
    async verifyModalVisible() {
        await this.actions.waitForVisible(this.locators.form.modal, 'User Modal');
    }

    async fillUserForm(data: any) {
        if (data.firstName) await this.actions.fill(this.locators.form.firstName, data.firstName, 'First Name');
        if (data.lastName) await this.actions.fill(this.locators.form.lastName, data.lastName, 'Last Name');
        if (data.email) {
            const emailInput = this.page.locator(this.locators.form.email);
            if (!await emailInput.isDisabled()) {
                await this.actions.fill(this.locators.form.email, data.email, 'Email');
            }
        }
        if (data.phone) await this.actions.fill(this.locators.form.phone, data.phone, 'Phone');
        if (data.role) await this.actions.selectByLabel(this.locators.form.role, data.role, 'Role Dropdown');
        if (data.project) await this.actions.selectByLabel(this.locators.form.project, data.project, 'Project Dropdown');
        if (data.status) {
            const statusInput = this.page.locator(this.locators.form.status);
            if (await statusInput.isVisible()) {
                await this.actions.selectByLabel(this.locators.form.status, data.status, 'Status Dropdown');
            }
        }
    }

    async clickSave() {
        await this.actions.click(this.locators.form.buttons.save, 'Save Button');
    }

    async clickInvite() {
        // Sometimes save is Invite for new users
        if (await this.page.locator(this.locators.form.buttons.invite).isVisible()) {
            await this.actions.click(this.locators.form.buttons.invite, 'Invite Button');
        } else {
            await this.clickSave();
        }
    }

    async verifyFormEmailDisabled() {
        await expect(this.page.locator(this.locators.form.email)).toBeDisabled();
    }

    // Dialogs
    async confirmAction() {
        await this.actions.click(this.locators.dialogs.confirmButton, 'Confirm Action');
    }

    // Validations
    async verifyFieldError(text: string) {
        await expect(this.page.locator(this.locators.messages.fieldError)).toContainText(text);
    }

    async verifySuccessToast(text: string) {
        const toast = this.page.locator(this.locators.messages.successToast);
        await expect(toast).toBeVisible();
        await expect(toast).toContainText(text); // Strict check might be needed
    }

    async verifyErrorToast(text: string = '') {
        const toast = this.page.locator(this.locators.messages.errorToast);
        await expect(toast).toBeVisible();
        if (text) await expect(toast).toContainText(text);
    }

    // DB Verifications
    async verifyUserInDb(email: string) {
        const query = `SELECT * FROM Users WHERE Email = '${email}'`;
        const results = await DbUtil.executeQuery(query);
        expect(results.length).toBeGreaterThan(0);
        return results[0];
    }

    async verifyUserStatusInDb(email: string, status: string) {
        const user = await this.verifyUserInDb(email);
        expect(user.Status).toBe(status);
    }

    async verifyUserProjectMappingInDb(email: string, projectName: string) {
        const query = `
            SELECT * FROM ProjectUsers pu
            JOIN Users u ON pu.UserId = u.Id
            JOIN Projects p ON pu.ProjectId = p.Id
            WHERE u.Email = '${email}' AND p.Name = '${projectName}'
         `;
        const results = await DbUtil.executeQuery(query);
        expect(results.length).toBeGreaterThan(0);
    }

    async verifyAuditLog(action: string, entityEmail: string, oldValue?: string, newValue?: string) {
        // Query audit logs
        const query = `SELECT * FROM AuditLogs WHERE EntityKey = '${entityEmail}' AND Action LIKE '%${action}%' ORDER BY CreatedAt DESC`;
        const results = await DbUtil.executeQuery(query);
        expect(results.length).toBeGreaterThan(0);

        if (oldValue && newValue) {
            expect(results[0].OldValue).toContain(oldValue);
            expect(results[0].NewValue).toContain(newValue);
        }
    }
}
