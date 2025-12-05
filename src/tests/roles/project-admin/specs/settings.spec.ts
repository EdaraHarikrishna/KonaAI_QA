import { test, expect } from '../../../../core/fixtures';
import { loginUser } from '../../../../core/login-utils';
import { UserRole } from '../../../../../config/users.config';
import { ProjectAdminSettingsPage } from '../../../../pages/project-admin/settings-page';

test.describe('Project Admin - Settings', () => {
    test('should login and view settings', async ({ page, logger }) => {
        logger.info(`Logging in as ${UserRole.PROJECT_ADMIN}`);
        await loginUser(page, UserRole.PROJECT_ADMIN);

        const settingsPage = new ProjectAdminSettingsPage(page, logger);
        logger.info('Successfully logged in as Project Admin');
    });
});
