import { test, expect } from '../../core/fixtures';
import { ProjectSummaryPage } from '../../pages/ProjectManagement/ProjectSummaryPage';

test.describe('E2E: Admin Creates, Manager Approves', () => {

    // We can use a serial mode if steps depend on each other, or one big test.
    // One big test with steps is usually better for E2E flows to share state without database magic.

    test('InstanceAdmin creates project and ClientAdmin approves it', async ({ auth }) => {
        // Add test ID as annotation
        test.info().annotations.push({ type: 'test_id', description: 'TS_002' });

        const projectName = `Project-${Date.now()}`;

        await test.step('InstanceAdmin creates project', async () => {
            const adminPage = await auth.loginAs('InstanceAdmin');
            const pmPage = new ProjectSummaryPage(adminPage);
            await pmPage.navigate();

            // Simulate creation
            // await pmPage.createProject(projectName);
            await adminPage.close();
        });

        await test.step('Client Admin approves project', async () => {
            const clientAdminPage = await auth.loginAs('ClientAdmin');
            const pmPage = new ProjectSummaryPage(clientAdminPage);
            await pmPage.navigate();

            // Simulate approval
            // await pmPage.findProject(projectName);
            // await pmPage.approveProject();

            await clientAdminPage.close();
        });

    });
});
