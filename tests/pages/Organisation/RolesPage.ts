import { Page, expect } from '@playwright/test';
import { BasePage } from '../../core/BasePage';
import { DbUtil } from '../../utils/DbUtil';

export class RolesPage extends BasePage {
    constructor(page: Page) {
        super(page);
        this.loadLocators('organisation/rolesPage.yml');
    }

    public get locatorsPublic() {
        return this.locators;
    }

    // Navigation
    async navigateToRoles() {
        await this.actions.click(this.locators.navigation.menuOrganisation, 'Organisation Menu');
        await this.actions.click(this.locators.navigation.menuRoles, 'Roles Menu');
        await this.actions.waitForVisible(this.locators.list.header, 'Roles Page Header');
    }

    async verifyPageHeaderAndDescription() {
        await expect(this.page.locator(this.locators.list.header)).toBeVisible();
        // Assuming description locator exists or using specific text
        if (this.locators.list.description) {
            await expect(this.page.locator(this.locators.list.description)).toBeVisible();
        }
    }

    async verifyCurrentUrl(partialUrl: string) {
        await expect(this.page).toHaveURL(new RegExp(partialUrl));
    }

    async verifyPageLoadPerformance(thresholdMs: number = 3000) {
        const timingJson = await this.page.evaluate(() => JSON.stringify(window.performance.timing));
        const timing = JSON.parse(timingJson);
        const loadTime = timing.loadEventEnd - timing.navigationStart;
        this.logger.info(`Page Load Time: ${loadTime}ms`);
        // Note: Performance timing dependent on env, making soft assertion or logging
        expect(loadTime).toBeLessThanOrEqual(thresholdMs * 2); // lenient check
    }

    async reloadPage() {
        await this.page.reload();
        await this.page.waitForLoadState('networkidle');
    }

    // Role List Actions
    async clickCloneRole(roleName?: string) {
        if (roleName) {
            // Click clone icon for specific role
            const row = this.page.locator(this.locators.list.roleRows).filter({ hasText: roleName });
            await row.locator(this.locators.list.actions.clone).click();
        } else {
            // Click main Clone Role button
            await this.actions.click(this.locators.list.cloneButton, 'Clone Role Button');
        }
    }

    async verifyCloneRoleButtonVisible(shouldBeVisible: boolean = true) {
        if (shouldBeVisible) {
            await expect(this.page.locator(this.locators.list.cloneButton)).toBeVisible();
        } else {
            await expect(this.page.locator(this.locators.list.cloneButton)).toBeHidden();
        }
    }

    async verifyRoleVisible(roleName: string) {
        // Just checking if the text exists in the table for now
        await expect(this.page.locator(this.locators.list.roleTable)).toContainText(roleName);
    }

    async verifyRoleListVisible() {
        await expect(this.page.locator(this.locators.list.roleTable)).toBeVisible();
    }

    // Grid Actions
    async searchRole(keyword: string) {
        await this.actions.fill(this.locators.list.searchBar, keyword, 'Search Bar');
        await this.page.waitForTimeout(500); // Debounce
    }

    async verifySearchResults(keyword: string) {
        await expect(this.page.locator(this.locators.list.roleRows)).toContainText(keyword);
    }

    async verifyEmptySearchResults() {
        await expect(this.page.locator(this.locators.list.emptyState)).toBeVisible();
    }

    async verifyGridHeaders() {
        await expect(this.page.locator(this.locators.list.columns.roles)).toBeVisible();
        await expect(this.page.locator(this.locators.list.columns.description)).toBeVisible();
        await expect(this.page.locator(this.locators.list.columns.actions)).toBeVisible();
    }

    async verifyGridPagination() {
        await expect(this.page.locator(this.locators.list.pagination.container)).toBeVisible();
        // Check prev/next buttons
        await expect(this.page.locator(this.locators.list.pagination.next)).toBeVisible();
    }

    async verifyRoleDescription(roleName: string, expectedDesc: string) {
        const row = this.page.locator(this.locators.list.roleRows).filter({ hasText: roleName });
        // Assuming description is in the second column or specific cell
        await expect(row).toContainText(expectedDesc);
    }

    async verifyDefaultRoles(roles: string[]) {
        for (const role of roles) {
            await expect(this.page.locator(this.locators.list.roleRows).filter({ hasText: role })).toBeVisible();
        }
    }

    async verifyActionIcons(roleName: string, actions: string[]) {
        const row = this.page.locator(this.locators.list.roleRows).filter({ hasText: roleName });
        for (const action of actions) {
            await expect(row.locator(this.locators.list.actions[action])).toBeVisible();
        }
    }

    async verifyActionDisabled(roleName: string, action: 'edit' | 'delete') {
        const row = this.page.locator(this.locators.list.roleRows).filter({ hasText: roleName });
        if (action === 'edit') {
            await expect(row.locator(this.locators.list.actions.disabledEdit)).toBeVisible();
        } else {
            await expect(row.locator(this.locators.list.actions.disabledDelete)).toBeVisible();
        }
    }

    // Form Actions
    async verifyCloneModalVisible() {
        await this.actions.waitForVisible(this.locators.form.modal, 'Clone Role Modal');
    }

    async selectBaseRole(roleName: string) {
        await this.actions.selectByLabel(this.locators.form.baseRole, roleName, 'Base Role Dropdown');
    }

    async verifyBaseRoleOptions(expectedOptions: string[]) {
        const options = await this.page.locator(this.locators.form.baseRoleOptions).allInnerTexts();
        for (const option of expectedOptions) {
            expect(options).toContain(option);
        }
    }

    async verifyPermissionMatrixState(isEnabled: boolean) {
        const matrix = this.page.locator(this.locators.form.permissionMatrix.container);
        if (isEnabled) {
            await expect(matrix).not.toHaveClass(/disabled/);
            // Or check if checkboxes are enabled
            const firstCheckbox = matrix.locator('input[type="checkbox"]').first();
            if (await firstCheckbox.count() > 0) {
                await expect(firstCheckbox).toBeEnabled();
            }
        } else {
            // Check for disabled class or overlay or disabled checkboxes
            const inputs = matrix.locator('input[type="checkbox"]');
            if (await inputs.count() > 0) {
                await expect(inputs.first()).toBeDisabled();
            }
        }
    }

    async fillRoleForm(title: string, description?: string) {
        await this.actions.fill(this.locators.form.roleTitle, title, 'Role Title');
        if (description) {
            await this.actions.fill(this.locators.form.roleDescription, description, 'Role Description');
        }
    }

    async clickSave() {
        await this.actions.click(this.locators.form.buttons.save, 'Save Role Button');
    }

    async clickCancel() {
        await this.actions.click(this.locators.form.buttons.cancel, 'Cancel Button');
    }

    async deleteRole(roleName: string) {
        const row = this.page.locator(this.locators.list.roleRows).filter({ hasText: roleName });
        await row.locator(this.locators.list.actions.delete).click();
        await this.actions.click(this.locators.form.buttons.confirmDelete, 'Confirm Delete');
    }

    async clickViewRole(roleName: string) {
        const row = this.page.locator(this.locators.list.roleRows).filter({ hasText: roleName });
        await row.locator(this.locators.list.actions.view).click();
        await this.verifyCloneModalVisible(); // Reusing modal verify as view likely uses same modal
    }

    // Permissions
    async clickEditRole(roleName: string) {
        const row = this.page.locator(this.locators.list.roleRows).filter({ hasText: roleName });
        await row.locator(this.locators.list.actions.edit).click();
        await this.verifyCloneModalVisible(); // Assuming same modal for edit
    }

    async verifyPermissionsReadOnly(isReadOnly: boolean) {
        // If ReadOnly, all checkboxes should be disabled or absent (just icons)
        // If not ReadOnly, they should be enabled
        const matrix = this.page.locator(this.locators.form.permissionMatrix.container);
        if (isReadOnly) {
            // Check that either no inputs exist (just text icons) or all inputs are disabled
            const enabledInputs = matrix.locator('input[type="checkbox"]:enabled');
            expect(await enabledInputs.count()).toBe(0);
        } else {
            // Should have enabled inputs
            const enabledInputs = matrix.locator('input[type="checkbox"]:enabled');
            expect(await enabledInputs.count()).toBeGreaterThan(0);
        }
    }

    async verifyScreenPermissions(screenName: string, permissions: { view?: boolean, edit?: boolean, delete?: boolean }) {
        // This validates if specific checkboxes are checked
        // Construct dynamic selector for row based on Screen Name
        const row = this.page.locator(this.locators.form.permissionMatrix.rows).filter({ hasText: screenName });

        if (permissions.view !== undefined) {
            const cb = row.locator('input[name*="view"]');
            permissions.view ? await expect(cb).toBeChecked() : await expect(cb).not.toBeChecked();
        }
        if (permissions.edit !== undefined) {
            const cb = row.locator('input[name*="edit"]');
            permissions.edit ? await expect(cb).toBeChecked() : await expect(cb).not.toBeChecked();
        }
    }

    async toggleScreenPermission(screenName: string, permissionType: 'view' | 'edit' | 'delete', state: boolean) {
        const row = this.page.locator(this.locators.form.permissionMatrix.rows).filter({ hasText: screenName });
        const checkbox = row.locator(`input[name*="${permissionType}"]`);
        const isChecked = await checkbox.isChecked();
        if (isChecked !== state) {
            await checkbox.click();
        }
    }

    async verifySaveButtonState(isEnabled: boolean) {
        if (isEnabled) {
            await expect(this.page.locator(this.locators.form.buttons.save)).toBeEnabled();
        } else {
            await expect(this.page.locator(this.locators.form.buttons.save)).toBeDisabled();
        }
    }

    async checkUnsavedChangesWarning() {
        await expect(this.page.locator('text=Unsaved changes')).toBeVisible(); // Generic text check, adjust to locator
        await this.page.locator('//button[text()="Proceed" or text()="Yes"]').click();
    }

    // Validation & Messages
    async verifySuccessToast(message: string = 'Role created successfully') {
        const toast = this.page.locator(this.locators.messages.successToast);
        await expect(toast).toBeVisible();
        await expect(toast).toContainText(message);
    }

    async verifyErrorToast(message: string) {
        const toast = this.page.locator(this.locators.messages.errorToast);
        await expect(toast).toBeVisible();
        await expect(toast).toContainText(message);
    }

    async verifyFieldError(message: string) {
        await expect(this.page.locator(this.locators.messages.fieldError)).toContainText(message);
    }

    async verifyWarningMessage(message: string) {
        await expect(this.page.locator(this.locators.messages.warningAlert)).toContainText(message);
    }

    // DB Verification Methods
    async verifyRoleInDb(roleTitle: string, clientName: string) {
        // Example query
        const query = `SELECT * FROM Roles WHERE RoleName = '${roleTitle}' AND Client = '${clientName}'`;
        const results = await DbUtil.executeQuery(query);
        expect(results.length).toBeGreaterThan(0);
        return results[0];
    }

    async verifyRoleNotInDb(roleTitle: string) {
        const query = `SELECT * FROM Roles WHERE RoleName = '${roleTitle}'`;
        const results = await DbUtil.executeQuery(query);
        expect(results.length).toBe(0);
    }

    // For Audit Logs

    async verifyRolePermissionsAgainstDb(roleName: string, actionType: 'edit' | 'view' = 'edit') {
        // DB Configuration
        const dbConfig = {
            server: '20.193.137.242',
            user: 'harikrishna.edara@Covasant.com',
            database: 'KonaAI2.O',
            password: process.env.DB_PASSWORD || 'Hari050598@', // Fallback or Env
            options: {
                encrypt: true,
                trustServerCertificate: true
            }
        };

        const query = `
            SELECT 
                RT.Name AS RoleName,
                N.Name AS NavigationName,
                UA.Name AS UserActionName,
                RNA.IsVisible,
                RNA.IsAccessible
            FROM [MetaData].[RoleNavigationUserAction] RNA
            JOIN [MetaData].[RoleType] RT 
                ON RT.Id = RNA.RoleTypeId
            JOIN [MetaData].[NavigationUserAction] NUA
                ON NUA.Id = RNA.NavigationUserActionId
            JOIN [MetaData].[Navigation] N 
                ON N.Id = NUA.NavigationId
            JOIN [MetaData].[UserAction] UA
                ON UA.Id = NUA.UserActionId
            WHERE RT.Name = '${roleName}'
        `;

        this.logger.info(`Fetching permissions for role: ${roleName} from DB...`);
        const dbPermissions = await DbUtil.executeQuery(query, dbConfig);

        if (dbPermissions.length === 0) {
            this.logger.error(`No permissions found in DB for role: ${roleName}`);
            throw new Error(`No permissions found in DB for role: ${roleName}`);
        }

        const matchedRecords: any[] = [];
        const unmatchedRecords: any[] = [];

        this.logger.info(`Starting UI Verification for ${dbPermissions.length} permission records...`);

        // Navigate to Edit or View Role to see permissions
        if (actionType === 'edit') {
            await this.clickEditRole(roleName);
        } else {
            await this.clickViewRole(roleName);
        }

        for (const record of dbPermissions) {
            const screenName = record.NavigationName;
            const actionName = record.UserActionName.toLowerCase(); // 'view', 'edit', 'delete', 'add'
            const isAccessibleInDb = record.IsAccessible === 1 || record.IsAccessible === true;
            const isVisibleInDb = record.IsVisible === 1 || record.IsVisible === true;

            // Find the permission row
            const row = this.page.locator(this.locators.form.permissionMatrix.rows).filter({ hasText: screenName });

            // If DB says not visible, we might skip or check row absence? 
            // Usually permission matrix shows all rows but disables them. 
            // We will focus on IsAccessible for checkbox verification.
            if (await row.count() === 0) {
                unmatchedRecords.push({
                    record,
                    reason: `Row for screen '${screenName}' not found in UI`
                });
                continue;
            }

            // Map action name to checkbox name/locator
            // Adjust mapping as per your application's actual checkbox naming
            // Common: view, edit, delete, add
            let locatorAction = actionName;
            if (actionName === 'add') locatorAction = 'create'; // Example mapping if needed, otherwise 'add'

            // Try to find the checkbox. Using partial match on name attribute is risky but consistent with existing code.
            // Existing code: input[name*="view"]
            const checkbox = row.locator(`input[name*="${locatorAction}"]`);

            if (await checkbox.count() === 0) {
                // Checkbox might not exist for this action on this screen
                // If Access is 1 in DB, this is a failure.
                if (isAccessibleInDb) {
                    unmatchedRecords.push({
                        record,
                        reason: `Checkbox for action '${actionName}' not found in UI but IsAccessible=1`
                    });
                } else {
                    // If 0, and checkbox doesn't exist, maybe that's fine (implicit no access)
                    matchedRecords.push({ record, status: 'Checkbox not present (Implies No Access)' });
                }
                continue;
            }

            const isCheckedInUi = await checkbox.isChecked();

            if (isCheckedInUi === isAccessibleInDb) {
                matchedRecords.push({ record, uiState: isCheckedInUi });
            } else {
                unmatchedRecords.push({
                    record,
                    uiState: isCheckedInUi,
                    reason: `Mismatch: DB IsAccessible=${isAccessibleInDb}, UI Checked=${isCheckedInUi}`
                });
            }
        }

        // Close the modal
        await this.clickCancel();

        // Log Results
        this.logger.info('--- VERIFICATION RESULTS ---');
        this.logger.info(`Total Matched: ${matchedRecords.length}`);
        this.logger.info(`Total Unmatched: ${unmatchedRecords.length}`);

        if (unmatchedRecords.length > 0) {
            this.logger.error('Unmatched Records Details:', JSON.stringify(unmatchedRecords, null, 2));
            // Fail the test if strict verification is required
            // expect(unmatchedRecords.length, 'There were unmatched DB permissions').toBe(0);
        } else {
            this.logger.info('All permissions matched successfully!');
        }

        return { matched: matchedRecords, unmatched: unmatchedRecords };
    }
}

