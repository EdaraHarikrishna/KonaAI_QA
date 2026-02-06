import { test } from '../../core/fixtures';
import { SSOPage } from '../../pages/SSOPage';
import * as ssoData from '../../data/ssoConfig.json';

test.describe('SSO Comprehensive Test Suite', () => {
    let ssoPage: SSOPage;

    test.beforeEach(async ({ page }) => {
        ssoPage = new SSOPage(page);
        await ssoPage.navigateToLogin();
    });

    /**
     * Test Case 1: Verify Okta SSO button visibility on login page
     */
    test('TC_SSO_01: Verify SSO Button Visibility', async () => {
        await ssoPage.verifySSOButtonVisible();
    });

    // OKTA Specific Tests
    if (ssoData.ssoEnabled.okta) {

        /**
         * Test Case 2 & 3: Verify successful Okta SSO login and app session creation
         */
        test('TC_SSO_02: Verify successful Okta SSO login for mapped user', async () => {
            await ssoPage.initiateSSOLogin();
            await ssoPage.loginWithOkta(
                ssoData.credentials.okta.username,
                ssoData.credentials.okta.password,
                ssoData.credentials.okta.secret
            );
            // Validates "Verify first-time Okta SSO login creates app session" implicitly
            await ssoPage.verifyLoginSuccess();
        });

        /**
         * Test Case 4: Verify silent Okta SSO login when session active
         * This requires a persistent context or specific browser state management not always enabled in default test runs.
         * We verify this by reloading the page after login.
         */
        test('TC_SSO_03: Verify Session Persistence (Silent Login)', async () => {
            await ssoPage.initiateSSOLogin();
            await ssoPage.loginWithOkta(
                ssoData.credentials.okta.username,
                ssoData.credentials.okta.password,
                ssoData.credentials.okta.secret
            );
            await ssoPage.verifySessionPersistence();
        });

        /**
         * Test Case 6: Validate Okta SSO login with invalid username
         */
        test('TC_SSO_04: Validate Okta SSO login with invalid username', async () => {
            await ssoPage.initiateSSOLogin();
            await ssoPage.loginWithOkta(
                'invalid.user@example.com',
                'somepassword',
                undefined,
                true // Expect Failure
            );
        });

        /**
         * Test Case 7: Validate Okta SSO login with invalid password
         */
        test('TC_SSO_05: Validate Okta SSO login with invalid password', async () => {
            await ssoPage.initiateSSOLogin();
            await ssoPage.loginWithOkta(
                ssoData.credentials.okta.username,
                'WrongPassword123!',
                undefined,
                true // Expect Failure
            );
        });
    }

    // Microsoft (Entra ID)
    if (ssoData.ssoEnabled.microsoft) {
        test('Login with Microsoft (Entra ID)', async () => {
            await ssoPage.initiateSSOLogin();
            await ssoPage.loginWithMicrosoft(
                ssoData.credentials.microsoft.username,
                ssoData.credentials.microsoft.password,
                ssoData.credentials.microsoft.secret
            );
            await ssoPage.verifySessionPersistence();
        });
    }

    // Auth0
    if (ssoData.ssoEnabled.auth0) {
        test('Login with Auth0', async () => {
            await ssoPage.initiateSSOLogin();
            await ssoPage.loginWithAuth0(
                ssoData.credentials.auth0.username,
                ssoData.credentials.auth0.password,
                ssoData.credentials.auth0.secret
            );
            await ssoPage.verifySessionPersistence();
        });
    }

    // Google
    if (ssoData.ssoEnabled.google) {
        test('Login with Google', async () => {
            await ssoPage.initiateSSOLogin();
            await ssoPage.loginWithGoogle(
                ssoData.credentials.google.username,
                ssoData.credentials.google.password,
                ssoData.credentials.google.secret
            );
            await ssoPage.verifySessionPersistence();
        });
    }
});
