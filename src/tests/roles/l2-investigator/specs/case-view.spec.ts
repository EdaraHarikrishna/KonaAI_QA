import { test, expect } from '../../../../core/fixtures';
import { loginUser } from '../../../../core/login-utils';
import { UserRole } from '../../../../../config/users.config';
import { L2CaseViewPage } from '../../../../pages/l2-investigator/case-view-page';

test.describe('L2 Investigator - Case View', () => {
    test('should login and view cases', async ({ page, logger }) => {
        logger.info(`Logging in as ${UserRole.L2_INVESTIGATOR}`);
        await loginUser(page, UserRole.L2_INVESTIGATOR);

        const casePage = new L2CaseViewPage(page, logger);
        logger.info('Successfully logged in as L2 Investigator');
    });
});
