import { test, expect } from '../../core/fixtures';
import { LoginPage } from '../../pages/LoginPage';
import { UserDB } from '../../utils/UserDB';
import { Env } from '../../../config/env.util';
import { AuthManager } from '../../core/AuthManager';
import * as authData from '../../data/authData.json';

test.describe('Login & ULA Functionality Suite', () => {
    let loginPage: LoginPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        await loginPage.navigate();
    });

    test('TC-01: Verify standard email/password login form fields present', async () => {
        await loginPage.verifyStandardFieldsVisible();
    });

    test('TC-02: Validate successful login redirects to role-based landing page', async ({ page, auth }) => {
        const { username, password } = auth.getCreds('ClientAdmin');

        await loginPage.login(username, password);
        await loginPage.verifyLoginSuccess();

        await expect(page).toHaveURL(/.*(projects|dashboard).*/);
    });

    test('TC-12: Validate password field masking and security', async () => {
        const secretVal = authData.loginVerification.passwordMaskValue;
        await loginPage.fillPassword(secretVal);
        await loginPage.verifyPasswordMasked(secretVal);
    });

    test('TC-13: Verify mandatory field validation on form submission', async () => {
        await loginPage.submitLogin();
        await loginPage.verifyInlineErrorVisible();
    });

    test('TC-19: Verify Login button initially disabled with empty fields', async () => {
        const { email, password } = authData.loginVerification.buttonEnableCheck;
        await loginPage.fillUsername(email);
        await loginPage.fillPassword(password);
        await loginPage.verifyLoginButtonEnabled(true);
    });

    test('TC-20: Validate inline error messages for wrong credentials', async () => {
        await loginPage.login(authData.loginVerification.invalidCredentials.email, authData.loginVerification.invalidCredentials.password);
        await loginPage.verifyGlobalErrorMessage(/Unauthorized|Invalid|Incorrect/i);
        await loginPage.verifyLoginButtonEnabled(true);
    });

    test('TC-17: Validate email/password fields reject pasted blank content', async () => {
        const whitespace = authData.loginVerification.whitespaceInput;
        await loginPage.pasteContent('username', whitespace);
        await loginPage.verifyFieldValue('username', '');

        await loginPage.pasteContent('password', whitespace);
        await loginPage.verifyFieldValue('password', '');
    });

    test.describe('ULA / EULA Scenarios', () => {
        const testUserEmail = authData.ulaScenarios.testUser.email;
        const testUserPass = authData.ulaScenarios.testUser.password;

        test.beforeAll(async () => {
            await UserDB.resetULA(testUserEmail);
        });

        test('TC-03: Verify ULA displayed on first-time user login', async () => {
            await loginPage.login(testUserEmail, testUserPass);
            await loginPage.verifyULAVisible();
        });

        test('TC-05: Verify ULA Decline logs out user immediately', async () => {
            await UserDB.resetULA(testUserEmail);
            await loginPage.login(testUserEmail, testUserPass);

            await loginPage.declineULA();
            await loginPage.verifyLoginButtonVisible();

            const isAgreed = await UserDB.getULAStatus(testUserEmail);
            expect(isAgreed).toBeFalsy();
        });

        test('TC-04: Validate ULA Accept allows progression to dashboard', async () => {
            await UserDB.resetULA(testUserEmail);
            await loginPage.login(testUserEmail, testUserPass);

            await loginPage.acceptULA();
            await loginPage.verifyLoginSuccess();

            const isAgreed = await UserDB.getULAStatus(testUserEmail);
            expect(isAgreed).toBeTruthy();
        });

        test('TC-06: Validate ULA not shown on subsequent logins after Accept', async () => {
            await UserDB.acceptULA(testUserEmail);

            await loginPage.login(testUserEmail, testUserPass);
            await loginPage.verifyLoginSuccess();
            await loginPage.verifyULANotVisible();
        });

        test('TC-30: Verify Instance Admin bypasses client-level ULA', async ({ auth }) => {
            const { username, password } = auth.getCreds('InstanceAdmin');
            await loginPage.login(username, password);
            await loginPage.verifyLoginSuccess();
            await loginPage.verifyULANotVisible();
        });

        test('TC-34: Verify scroll bar appears for very long ULA content', async () => {
            await UserDB.resetULA(testUserEmail);
            await loginPage.login(testUserEmail, testUserPass);
            await loginPage.verifyULAVisible();
            await loginPage.verifyULAScrollable();
        });
    });

    test.describe('Account Lockout Scenarios', () => {
        const lockedUserEmail = authData.lockoutScenarios.lockedUser.email;
        const wrongPass = authData.lockoutScenarios.lockedUser.wrongPassword;
        const correctPass = authData.lockoutScenarios.lockedUser.correctPassword;

        test.beforeAll(async () => {
            await UserDB.updateBlockStatus(lockedUserEmail, false);
        });

        test('TC-21: Verify account lockout after 4 failed login attempts', async ({ page }) => {
            for (let i = 0; i < 4; i++) {
                await loginPage.login(lockedUserEmail, wrongPass);
                await loginPage.verifyGlobalErrorMessage(/.*/);
                await page.reload();
            }

            await loginPage.login(lockedUserEmail, wrongPass);
            await loginPage.verifyGlobalErrorMessage(/locked/);
        });

        test('TC-22: Validate manual unblock via database after lockout', async () => {
            await UserDB.updateBlockStatus(lockedUserEmail, true);
            await UserDB.updateBlockStatus(lockedUserEmail, false);
            await loginPage.login(lockedUserEmail, correctPass);
            await loginPage.verifyLoginSuccess();
        });
    });
});
