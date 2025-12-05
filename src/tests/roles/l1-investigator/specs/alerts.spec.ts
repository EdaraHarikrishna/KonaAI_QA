import { test, expect } from '../../../../core/fixtures';
import { loginUser } from '../../../../core/login-utils';
import { UserRole } from '../../../../../config/users.config';
import { L1AlertsPage } from '../../../../pages/l1-investigator/alerts-page';

test.describe('L1 Investigator - Alerts', () => {
    test('should login and view alerts', async ({ page, logger }) => {
        logger.info(`Logging in as ${UserRole.L1_INVESTIGATOR}`);
        await loginUser(page, UserRole.L1_INVESTIGATOR);

        const alertsPage = new L1AlertsPage(page, logger);
        logger.info('Successfully logged in as L1 Investigator');
    });
});
