import { test, expect } from '../../../../core/fixtures'; // Import from custom fixtures
import { loginUser } from '../../../../core/login-utils';
import { UserRole } from '../../../../../config/users.config';
import { AllProjectsPage } from '../../../../pages/instance-admin/all-projects-page';
import { DataLoader } from '../../../../core/data-loader';

// Define interface for type safety
interface AllProjectsTestData {
    searchQuery: string;
    expectedStatus: string;
}

test.describe('Instance Admin - All Projects', () => {
    let allProjectsPage: AllProjectsPage;

    // Load data
    const testData = DataLoader.load<AllProjectsTestData>('screens/all-projects.json');

    // Note: 'logger' is now injected automatically by the fixture!
    test.beforeEach(async ({ page, logger }) => {
        logger.info('Starting test setup...');

        // 1. Login as Instance Admin
        logger.info(`Logging in as ${UserRole.INSTANCE_ADMIN}`);
        await loginUser(page, UserRole.INSTANCE_ADMIN);

        // 2. Initialize POM (Pass logger)
        allProjectsPage = new AllProjectsPage(page, logger);

        // 3. Navigate to screen
        await allProjectsPage.goto();
    });

    test('should display project list and allow search', async ({ page, logger }) => {
        logger.info(`Test: Search Project with query "${testData.searchQuery}"`);

        // Act (Logging is now handled inside the POM methods!)
        await allProjectsPage.searchProject(testData.searchQuery);

        // Assert
        const status = await allProjectsPage.getProjectStatus(testData.searchQuery);
        expect(status).toBe(testData.expectedStatus);
    });

    test('should allow creating a new project', async ({ page }) => {
        await allProjectsPage.clickCreateProject();
        await expect(page).toHaveURL(/.*\/create-project/);
    });
});
