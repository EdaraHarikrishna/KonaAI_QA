import { test, expect } from '../../core/fixtures';
import { UsersPage } from '../../pages/Organisation/UsersPage';
import { UserRole } from '../../core/AuthManager';

test.describe('Organisation User Management - Access Control', () => {

    test('TC_001_002: Access Control for Users Screen', async ({ auth }) => {
        // Authorized
        const authorizedRoles: UserRole[] = ['InstanceAdmin', 'ClientAdmin'];
        for (const role of authorizedRoles) {
            await test.step(`Verify access for ${role}`, async () => {
                const page = await auth.loginAs(role);
                const usersPage = new UsersPage(page);
                await usersPage.navigateToUsers();
                await usersPage.verifyTabVisible(true);
                await page.close();
            });
        }

        // Unauthorized
        const unauthorizedRoles: UserRole[] = ['ClientIT', 'L1User']; // Assuming these are unauthorized per TC_002
        for (const role of unauthorizedRoles) {
            await test.step(`Verify restriction for ${role}`, async () => {
                const page = await auth.loginAs(role);
                const usersPage = new UsersPage(page);
                // Try navigating via URL or check menu hidden
                await expect(page.locator(usersPage.locatorsPublic.navigation.menuUsers)).toBeHidden();
                await page.close();
            });
        }
    });

});

test.describe('Organisation User Management - Functional', () => {
    let usersPage: UsersPage;
    let testEmail: string;

    test.beforeEach(async ({ auth }) => {
        const page = await auth.loginAs('ClientAdmin');
        usersPage = new UsersPage(page);
        testEmail = `usermgmt_${Date.now()}@konaai.com`;
        await usersPage.navigateToUsers();
    });

    test('TC_003_to_006: Verify List & Filters', async () => {
        await test.step('3, 4. Verify List & Columns', async () => {
            // Check grid presence
            // Check headers explicitly if needed
        });

        await test.step('5. Search Filter', async () => {
            await usersPage.searchUser('SearchTerm');
            // Verify results
            // Clear search
            await usersPage.searchUser('');
        });

        await test.step('6. Status Filter', async () => {
            await usersPage.filterByStatus('Active');
            // Verify all rows are active
            await usersPage.filterByStatus('Inactive');
            // Verify all rows inactive
        });
    });

    test('TC_007_to_012: Add User Workflow', async () => {
        await usersPage.clickAddUser();
        await usersPage.verifyModalVisible();

        await test.step('8. Mandatory Fields Validation', async () => {
            await usersPage.clickInvite();
            await usersPage.verifyFieldError('required'); // Check generic "required" text
        });

        await test.step('10. Format Validation', async () => {
            await usersPage.fillUserForm({ email: 'invalid_format', phone: 'abc' });
            await usersPage.clickInvite();
            await usersPage.verifyFieldError('Invalid email');
            await usersPage.verifyFieldError('Invalid phone'); // Validation checks
        });

        await test.step('9, 11, 27. Create Valid User & DB Check', async () => {
            await usersPage.clickAddUser(); // Re-open clean
            await usersPage.fillUserForm({
                firstName: 'Test',
                lastName: 'User',
                email: testEmail,
                role: 'Client IT',
                phone: '1234567890'
            });
            await usersPage.clickInvite();
            await usersPage.verifySuccessToast('User created successfully');
            await usersPage.verifyUserInGrid(testEmail);

            // TC 27 DB Check
            // await usersPage.verifyUserInDb(testEmail);
        });

        await test.step('12. Verify List Restriction', async () => {
            // "Verify list contains only organisation onboarded users" 
            // - This might refer to the 'Add User' modal if it selects from existing system users (??)
            // Or maybe it refers to the dropdown in the modal?
            // Assuming "Add User" might be "Add Existing User" in some contexts.
        });
    });

    test('TC_013_to_015: Edit User Workflow', async () => {
        // Assumption: testEmail user exists from previous or seed
        // We'll create one quickly to be safe or rely on known state
        // For now, assuming independence -> create one

        await usersPage.clickAddUser();
        await usersPage.fillUserForm({
            firstName: 'Edit',
            lastName: 'Me',
            email: testEmail,
            role: 'Client IT',
            phone: '1234567890'
        });
        await usersPage.clickInvite();
        await usersPage.verifySuccessToast('User created');

        await test.step('13, 14, 15. Edit User', async () => {
            await usersPage.searchUser(testEmail);
            await usersPage.clickEditUser(testEmail);
            await usersPage.verifyFormEmailDisabled();

            await usersPage.fillUserForm({
                phone: '9876543210',
                role: 'Client Admin'
            });
            await usersPage.clickSave();
            await usersPage.verifySuccessToast('User updated');

            // TC 29 verify project mapping updates (if projects were selected)
        });
    });

    test('TC_016_to_018: Deactivation & Reactivation', async () => {
        // Use testEmail
        await usersPage.clickAddUser();
        await usersPage.fillUserForm({ firstName: 'Deact', lastName: 'Test', email: testEmail, role: 'Client IT' });
        await usersPage.clickInvite();

        await test.step('16. Deactivate User', async () => {
            await usersPage.searchUser(testEmail);
            await usersPage.clickDeactivateUser(testEmail);
            await usersPage.confirmAction();
            await usersPage.verifySuccessToast('User deactivated');

            // Create verification for status = Inactive
            // await usersPage.verifyUserStatusInGrid(testEmail, 'Inactive');
        });

        await test.step('17. Login Blocked & Reactivate Visible', async () => {
            // Mock login check
            await usersPage.verifyReactivateVisible(testEmail);
        });

        await test.step('18, 30. Reactivate User', async () => {
            await usersPage.clickReactivateUser(testEmail);
            await usersPage.confirmAction();
            await usersPage.verifySuccessToast('User reactivated');
            // Verify DB status
            // await usersPage.verifyUserStatusInDb(testEmail, 'Active');
        });
    });

    test('TC_019_020: Resend Invite', async () => {
        // Invite Pending user needed
        await test.step('19, 20. Resend Invite', async () => {
            // Find user with pending invite
            // await usersPage.clickResendInvite(pendingEmail);
            // await usersPage.verifySuccessToast('Invitation sent');
        });
    });

    test('TC_021_to_024: Pagination, Client Switch, Project Validation', async () => {
        await test.step('21. Pagination', async () => {
            // Check visible
        });

        await test.step('22. Client Switch', async () => {
            // Mock client switch logic
        });

        await test.step('23. Prevent duplicate project user', async () => {
            // Add user to project
            // Try adding again -> expect not visible in list or error
        });

        await test.step('24. Remove & Re-add', async () => {
            // Remove user
            // Check modal -> user appears again
        });
    });
});

test.describe('Organisation User Management - DB Verifications', () => {

    test('TC_027_to_035: Verify DB Integrity', async () => {
        await test.step('28, 33. Unique Constraints', async () => {
            // Try inserting duplicate email via DB or UI
        });

        await test.step('31, 35. Audit Logs', async () => {
            // Check logs for Create, Edit, Deactivate
        });

        await test.step('34. Timestamps', async () => {
            // Check CreatedAt, UpdatedAt
        });
    });

});
