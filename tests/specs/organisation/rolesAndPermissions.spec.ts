import { test, expect } from '../../core/fixtures';
import { RolesPage } from '../../pages/Organisation/RolesPage';

test.describe('Combined Roles & Permissions Suite', () => {
    let rolesPage: RolesPage;
    let createdRoleName: string;

    const defaultRoles = [
        'Instance Admin',
        'Client IT',
        'Client Admin',
        'Project Admin',
        'Data Manager',
        'Investigator',
        'L2',
        'L1'
    ];

    test.beforeEach(async ({ auth }) => {
        const page = await auth.loginAs('InstanceAdmin');
        rolesPage = new RolesPage(page);
        await rolesPage.navigateToRoles();
    });

    test('TC-01 to TC-04: UI & Navigation Verification (Landing Page)', async () => {
        await test.step('TC-01: Verify navigation to Roles screen from Client View', async () => {
            await rolesPage.verifyRoleListVisible();
        });

        await test.step('TC-02: Verify Roles page header and description display correctly', async () => {
            await rolesPage.verifyPageHeaderAndDescription();
        });

        await test.step('TC-03: Validate the grid displays columns for Roles, Description, and Actions', async () => {
            await rolesPage.verifyGridHeaders();
        });

        await test.step('TC-04: Verify action icons (View, Delete, Clone,Edit ) appear under Actions column', async () => {
            await rolesPage.verifyActionIcons('Client Admin', ['view', 'clone']); // Default role, no edit/delete
        });
    });

    test('TC-05 to TC-06: Search Functionality', async () => {
        await test.step('TC-05: Validate search functionality with valid role keyword', async () => {
            const searchRole = 'Instance Admin';
            await rolesPage.searchRole(searchRole);
            await rolesPage.verifySearchResults(searchRole);
            await rolesPage.reloadPage();
        });

        await test.step('TC-06: Validate search with invalid or non-existing role keyword', async () => {
            await rolesPage.searchRole('NonExistentRoleXYZ');
            await rolesPage.verifyEmptySearchResults();
        });
    });

    test('TC-07 & TC-09: URL & Performance', async () => {
        await test.step('TC-07: Verify URL change upon navigation to Roles screen', async () => {
            await rolesPage.verifyCurrentUrl('/roles');
        });

        await test.step('TC-09: Verify page load time for Roles landing page', async () => {
            await rolesPage.verifyPageLoadPerformance(5000);
        });
    });

    test('TC-11, TC-15 to TC-17: Default Roles Verification', async () => {
        await test.step('TC-11 & TC-15: Verify all default roles are visible', async () => {
            await rolesPage.verifyDefaultRoles(defaultRoles);
        });

        await test.step('TC-16: Validate default role descriptions are displayed correctly', async () => {
            await rolesPage.verifyRoleDescription('Instance Admin', 'Platform Administrator');
        });

        await test.step('TC-17: Verify action icons displayed for all roles', async () => {
            await rolesPage.verifyActionIcons('L1', ['view', 'clone']);
        });
    });

    test('TC-18 to TC-20: Default Roles Protection', async () => {
        const sensitiveRole = 'Instance Admin';

        await test.step('TC-18: Validate default roles cannot be edited', async () => {
            await rolesPage.verifyActionDisabled(sensitiveRole, 'edit');
        });

        await test.step('TC-19: Validate default roles cannot be deleted', async () => {
            await rolesPage.verifyActionDisabled(sensitiveRole, 'delete');
        });

        await test.step('TC-20: Verify default roles View functionality works correctly', async () => {
            await rolesPage.clickViewRole(sensitiveRole);
            await rolesPage.verifyCloneModalVisible();
            await rolesPage.verifyPermissionsReadOnly(true); // Should be read-only
            await rolesPage.clickCancel();
        });
    });

    test('TC-21 to TC-23: Clone & Custom Role Logic', async () => {
        const newRoleName = `Auto_Clone_${Date.now()}`;

        await test.step('TC-23: Verify Clone works for all roles (Create clone)', async () => {
            await rolesPage.clickCloneRole('Client IT');
            await rolesPage.selectBaseRole('Client IT');
            await rolesPage.fillRoleForm(newRoleName, 'Cloned Description');
            await rolesPage.clickSave();
            await rolesPage.verifySuccessToast();
        });

        await test.step('TC-21: Validate custom roles can be edited successfully', async () => {
            await rolesPage.reloadPage(); // Ensure list refresh
            await rolesPage.searchRole(newRoleName);
            await rolesPage.verifyActionIcons(newRoleName, ['view', 'edit', 'clone', 'delete']);

            // Verify Edit Mode
            await rolesPage.clickEditRole(newRoleName);
            await rolesPage.verifyPermissionsReadOnly(false); // Editable
            await rolesPage.clickCancel();
        });

        await test.step('TC-22: Validate custom roles can be deleted successfully', async () => {
            await rolesPage.deleteRole(newRoleName);
            await rolesPage.verifySuccessToast();
            await rolesPage.verifyEmptySearchResults();
        });
    });

    test('TC-Validation: Duplicate & Mandatory Checks', async () => {
        await test.step('Validate duplicate role names are prevented', async () => {
            await rolesPage.clickCloneRole();
            await rolesPage.selectBaseRole('Client Admin');
            await rolesPage.fillRoleForm('Client Admin');
            await rolesPage.clickSave();
            await rolesPage.verifyErrorToast('Exists');
            await rolesPage.clickCancel();
        });

        await test.step('Validate Mandatory Fields', async () => {
            await rolesPage.clickCloneRole();
            await rolesPage.clickSave();
            await rolesPage.verifyFieldError('required');
            await rolesPage.clickCancel();
        });
    });

    test('TC-Permissions: View/Edit Matrix Logic', async () => {
        const matrixRole = `Matrix_${Date.now()}`;

        await test.step('Create Role for Permission Testing', async () => {
            await rolesPage.clickCloneRole();
            await rolesPage.selectBaseRole('Client IT');
            await rolesPage.verifyPermissionMatrixState(true);
            await rolesPage.fillRoleForm(matrixRole);
            await rolesPage.clickSave();
            await rolesPage.verifySuccessToast();
        });

        await test.step('Validate Edit Persistence', async () => {
            await rolesPage.clickEditRole(matrixRole);
            await rolesPage.toggleScreenPermission('User Management', 'view', false); // Turn off View
            await rolesPage.clickSave();
            await rolesPage.verifySuccessToast();

            // Re-open and Verify
            await rolesPage.clickEditRole(matrixRole);
            await rolesPage.verifyScreenPermissions('User Management', { view: false });
            await rolesPage.clickCancel();
        });

        await test.step('Cleanup', async () => {
            await rolesPage.deleteRole(matrixRole);
            await rolesPage.verifySuccessToast();
        });
    });

    test('TC-DB: Verify DB Persistence & Permissions', async () => {
        const dbRole = `DB_Test_${Date.now()}`;

        await test.step('TC-DB-01: Verify DB Persistence for New Role', async () => {
            await rolesPage.clickCloneRole();
            await rolesPage.selectBaseRole('Client IT');
            await rolesPage.fillRoleForm(dbRole, 'DB Verification Role');
            await rolesPage.clickSave();
            await rolesPage.verifySuccessToast();

            await rolesPage.verifyRoleInDb(dbRole, 'KonaAi');
        });

        await test.step('TC-DB-02: Verify Role Permissions Against DB (Instance Admin)', async () => {
            // Verifying 'Instance Admin' using View mode (Read Only)
            await rolesPage.verifyRolePermissionsAgainstDb('Instance Admin', 'view');
        });

        await test.step('Cleanup', async () => {
            await rolesPage.deleteRole(dbRole);
        });
    });
});
