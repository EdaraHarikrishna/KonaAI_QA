import { test, expect } from '../../../../core/fixtures';
import { loginUser } from '../../../../core/login-utils';
import { UserRole } from '../../../../../config/users.config';
import { DataManagerImportPage } from '../../../../pages/data-manager/data-import-page';

test.describe('Data Manager - Import', () => {
    test('should login and view import page', async ({ page, logger }) => {
        logger.info(`Logging in as ${UserRole.DATA_MANAGER}`);
        await loginUser(page, UserRole.DATA_MANAGER);

        const importPage = new DataManagerImportPage(page, logger);
        logger.info('Successfully logged in as Data Manager');
    });
});
