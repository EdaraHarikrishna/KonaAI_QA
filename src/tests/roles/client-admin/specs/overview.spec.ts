import { test, expect } from '../../../../core/fixtures';
import { loginUser } from '../../../../core/login-utils';
import { UserRole } from '../../../../../config/users.config';
import { ClientAdminOverviewPage } from '../../../../pages/client-admin/overview-page';

test.describe('Client Admin - Overview', () => {
    test('should login and view overview', async ({ page, logger }) => {
        logger.info(`Logging in as ${UserRole.CLIENT_ADMIN}`);
        await loginUser(page, UserRole.CLIENT_ADMIN);

        const overviewPage = new ClientAdminOverviewPage(page, logger);
        logger.info('Successfully logged in as Client Admin');
    });
});
