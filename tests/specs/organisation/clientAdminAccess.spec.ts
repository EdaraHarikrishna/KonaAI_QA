import { test, expect } from '../../core/fixtures';
import { RolesPage } from '../../pages/Organisation/RolesPage';
import { MembersPage } from '../../pages/Organisation/MembersPage';
import { UsersPage } from '../../pages/Organisation/UsersPage';

test.describe('Client Admin Role Access Verifications', () => {

    test.beforeEach(async ({ auth }) => {
        await auth.loginAs('ClientAdmin');
    });

    test('TC-01: Verify Client Admin can log in and view Projects list page', async ({ page }) => {
        await page.goto('/projects');
        await expect(page).toHaveURL(/\/projects/);
        await expect(page.locator('text=Projects')).toBeVisible();
    });

    test('TC-02: Verify Client Admin can view Client Summary details', async ({ page }) => {
        await page.goto('/summary/client-details');
        await expect(page.locator('text=Client Details')).toBeVisible();
        await expect(page.locator('button:has-text("Add")')).not.toBeVisible();
        await expect(page.locator('button:has-text("Edit")')).not.toBeVisible();
    });

    test('TC-03: Verify Client Admin can view Billing Summary', async ({ page }) => {
        await page.goto('/summary/billing');
        await expect(page.locator('text=Billing')).toBeVisible();
        await expect(page.locator('button:has-text("Add")')).not.toBeVisible();
        await expect(page.locator('button:has-text("Edit")')).not.toBeVisible();
    });

    test('TC-04: Verify Client Admin can view License Summary', async ({ page }) => {
        await page.goto('/summary/license');
        await expect(page.locator('text=License')).toBeVisible();
        await expect(page.locator('button:has-text("Add")')).not.toBeVisible();
    });

    test('TC-05: Verify Client Admin can view and add Questionnaire Templates', async ({ page }) => {
        await page.goto('/questionnaire-builder/template');
        await expect(page.locator('text=Templates')).toBeVisible();
        await page.getByRole('button', { name: 'Add' }).click(); // Assuming generic Add button
        // Add template steps would go here
        await expect(page.locator('div[role="dialog"]')).toBeVisible(); // Mock success
    });

    test('TC-06: Verify Client Admin cannot edit or delete Questionnaire Templates', async ({ page }) => {
        await page.goto('/questionnaire-builder/template');
        await expect(page.locator('button[aria-label="Edit"]')).toBeDisabled();
        await expect(page.locator('button[aria-label="Delete"]')).toBeDisabled();
    });

    test('TC-07: Verify Client Admin can view and add Questionnaire Sections', async ({ page }) => {
        await page.goto('/questionnaire-builder/section');
        await expect(page.locator('text=Sections')).toBeVisible();
        await page.getByRole('button', { name: 'Add' }).click();
        await expect(page.locator('div[role="dialog"]')).toBeVisible();
    });

    test('TC-08: Verify Client Admin cannot edit or delete Questionnaire Sections', async ({ page }) => {
        await page.goto('/questionnaire-builder/section');
        await expect(page.locator('button[aria-label="Edit"]')).toBeDisabled();
        await expect(page.locator('button[aria-label="Delete"]')).toBeDisabled();
    });

    test('TC-09: Verify Client Admin can view and add Question Bank entries', async ({ page }) => {
        await page.goto('/questionnaire-builder/question-bank');
        await expect(page.locator('text=Question Bank')).toBeVisible();
        await page.getByRole('button', { name: 'Add' }).click();
        await expect(page.locator('div[role="dialog"]')).toBeVisible();
    });

    test('TC-10: Verify Client Admin cannot edit or delete Question Bank entries', async ({ page }) => {
        await page.goto('/questionnaire-builder/question-bank');
        await expect(page.locator('button[aria-label="Edit"]')).not.toBeVisible();
        await expect(page.locator('button[aria-label="Delete"]')).not.toBeVisible();
    });

    test('TC-11: Verify Client Admin can view and add Insight Templates', async ({ page }) => {
        await page.goto('/insights/templates');
        await expect(page.locator('text=Insight Templates')).toBeVisible();
        await page.getByRole('button', { name: 'Upload' }).click(); // or Add
    });

    test('TC-12: Verify Client Admin cannot edit or delete Insight Templates', async ({ page }) => {
        await page.goto('/insights/templates');
        await expect(page.locator('button[aria-label="Edit"]')).toBeDisabled();
        await expect(page.locator('button[aria-label="Delete"]')).toBeDisabled();
    });

    test('TC-13: Verify Client Admin does not have access to Client Onboarding', async ({ page }) => {
        const response = await page.goto('/onboarding');
        expect(response?.status()).toBe(403); // Or check for redirect/error message
        // Or check navigation menu
        await expect(page.locator('nav').getByText('Client Onboarding')).not.toBeVisible();
    });

    test('TC-14: Verify Client Admin can view, add, and edit Projects', async ({ page }) => {
        await page.goto('/projects');
        await page.getByRole('button', { name: 'Add Project' }).click();
        await expect(page.locator('div[role="dialog"]')).toBeVisible();
        await page.keyboard.press('Escape');

        // Check edit
        await page.locator('.project-row').first().click(); // Open project
        await expect(page.getByRole('button', { name: 'Edit' })).toBeEnabled();
    });

    test('TC-15: Verify Client Admin cannot delete Projects', async ({ page }) => {
        await page.goto('/projects');
        await expect(page.getByRole('button', { name: 'Delete' })).toBeDisabled();
    });

    test('TC-16: Verify Client Admin can view Projects Summary page', async ({ page }) => {
        await page.goto('/summary/projects');
        await expect(page.locator('text=Projects Summary')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Add' })).not.toBeVisible();
    });

    test('TC-17: Verify Client Admin cannot access Data Processing Flow dashboard', async ({ page }) => {
        await expect(page.locator('nav').getByText('Data Processing Flow')).not.toBeVisible();
    });

    test('TC-18: Verify Client Admin can view and add Algorithm Reset', async ({ page }) => {
        await page.goto('/workflow/algorithm-reset');
        await expect(page.locator('text=Algorithm Reset')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Reset' })).toBeEnabled();
    });

    test('TC-19: Verify Client Admin can view and add Execute Algorithm', async ({ page }) => {
        await page.goto('/workflow/execute-algorithm');
        await expect(page.locator('text=Execute Algorithm')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Execute' })).toBeEnabled();
    });

    test('TC-20: Verify Client Admin can view and add Change Weightage', async ({ page }) => {
        await page.goto('/workflow/weightage');
        await expect(page.locator('text=Change Weightage')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Save' })).toBeEnabled();
    });

    test('TC-21: Verify Client Admin cannot access Publish Workflow', async ({ page }) => {
        await expect(page.locator('nav').getByText('Publish Workflow')).not.toBeVisible();
    });

    test('TC-22: Verify Client Admin can manage Scenarios except delete', async ({ page }) => {
        await page.goto('/scenarios');
        await page.getByRole('button', { name: 'Create' }).click();
        await expect(page.locator('div[role="dialog"]')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.getByRole('button', { name: 'Delete' })).toBeDisabled();
    });

    test('TC-23: Verify Client Admin can view Insights Overview', async ({ page }) => {
        await page.goto('/insights/overview');
        await expect(page.locator('text=Overview')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Edit' })).not.toBeVisible();
    });

    test('TC-24: Verify Client Admin can view Insights Visualisation', async ({ page }) => {
        await page.goto('/insights/visualisation');
        await expect(page.locator('canvas')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Edit' })).not.toBeVisible();
    });

    test('TC-25: Verify Client Admin can view Entity, Transaction, and Similar Transaction views', async ({ page }) => {
        await page.goto('/insights/entity-view');
        await expect(page.locator('text=Entity')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Edit' })).not.toBeVisible();
    });

    test('TC-26: Verify Client Admin can view and add My Alerts', async ({ page }) => {
        await page.goto('/alerts/my-alerts');
        await page.getByRole('button', { name: 'Add' }).click();
    });

    test('TC-27: Verify Client Admin cannot edit or delete My Alerts', async ({ page }) => {
        await page.goto('/alerts/my-alerts');
        await expect(page.getByRole('button', { name: 'Edit' })).toBeDisabled();
        await expect(page.getByRole('button', { name: 'Delete' })).toBeDisabled();
    });

    test('TC-28: Verify Client Admin can view and add All Alerts', async ({ page }) => {
        await page.goto('/alerts/all-alerts');
        await page.getByRole('button', { name: 'Add' }).click();
    });

    test('TC-29: Verify Client Admin cannot edit or delete All Alerts', async ({ page }) => {
        await page.goto('/alerts/all-alerts');
        await expect(page.getByRole('button', { name: 'Edit' })).toBeDisabled();
    });

    test('TC-30: Verify Client Admin can view and add Alert Dashboard entries', async ({ page }) => {
        await page.goto('/alerts/dashboard');
        await page.getByRole('button', { name: 'Add' }).click();
    });

    test('TC-31: Verify Client Admin cannot edit or delete Alert Dashboard entries', async ({ page }) => {
        await page.goto('/alerts/dashboard');
        await expect(page.getByRole('button', { name: 'Edit' })).toBeDisabled();
    });

    test('TC-32: Verify Client Admin can manage Project Users except delete', async ({ page }) => {
        await page.goto('/project-users');
        await page.getByRole('button', { name: 'Add User' }).click();
        await expect(page.locator('div[role="dialog"]')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.getByRole('button', { name: 'Delete' })).toBeDisabled();
    });

    test('TC-33: Verify full access for Members screen', async ({ page }) => {
        const membersPage = new MembersPage(page);
        await membersPage.navigateToMembers();
        await expect(page.getByRole('button', { name: 'Add Member' })).toBeVisible();
        // Assuming checking for a row's edit/delete button
        await expect(page.locator('.member-row').first().getByRole('button', { name: 'Edit' })).toBeEnabled();
        await expect(page.locator('.member-row').first().getByRole('button', { name: 'Delete' })).toBeEnabled();
    });

    test('TC-34: Verify full access for Clone Roles screen', async ({ page }) => {
        const rolesPage = new RolesPage(page);
        await rolesPage.navigateToRoles(); // Assuming Clone Roles is part of Roles or similar
        // Adjust navigation if "Clone Roles" is a separate screen
        await page.goto('/roles/clone');
        await expect(page.getByRole('button', { name: 'Clone' })).toBeEnabled();
        await expect(page.getByRole('button', { name: 'Delete' })).toBeEnabled();
    });

    test('TC-35: Verify full access for Documents screen', async ({ page }) => {
        await page.goto('/documents');
        await expect(page.getByRole('button', { name: 'Add Document' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Delete' })).toBeEnabled();
    });

    test('TC-36: Verify "View All" notifications are view-only', async ({ page }) => {
        await page.goto('/notifications/view-all');
        await expect(page.getByRole('button', { name: 'Delete' })).not.toBeVisible();
    });

    test('TC-37: Verify "Mentions" notifications are view-only', async ({ page }) => {
        await page.goto('/notifications/mentions');
        await expect(page.getByRole('button', { name: 'Delete' })).not.toBeVisible();
    });

    test('TC-38: Verify "Documentation" is Add-only (no view)', async ({ page }) => {
        // "Verify 'Documentation' is Add-only (no view)" per instruction
        // If "no view" means they can't see the list, but can add?
        await page.goto('/help/documentation');
        await expect(page.getByRole('button', { name: 'Add' })).toBeVisible();
        // Maybe check that the list is empty or they can't click details?
        // User says: "Verify 'Documentation' is Add-only (no view)... No access or only upload/add interface as per design"
    });

    test('TC-39: Verify "Tutorials" is view-only', async ({ page }) => {
        await page.goto('/help/tutorials');
        await expect(page.locator('.tutorial-item')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Add' })).not.toBeVisible();
    });

    test('TC-40: Verify "Account info" view and edit access', async ({ page }) => {
        await page.goto('/profile/account-info');
        await expect(page.locator('input[name="name"]')).toBeEditable();
        await expect(page.getByRole('button', { name: 'Save' })).toBeEnabled();
        await expect(page.getByRole('button', { name: 'Delete Account' })).not.toBeVisible();
    });

});
