import { Page } from '@playwright/test';
import { BasePage } from '../core/BasePage';
import * as OTPAuth from 'otpauth';

export class SSOPage extends BasePage {
    constructor(page: Page) {
        super(page);
        this.loadLocators('ssoPage.yml');
    }

    /**
     * Navigates to the application login page
     */
    async navigateToLogin() {
        await this.actions.navigateTo(process.env.BASE_URL || 'https://konaai-dit.mykonaai.com');
    }

    /**
     * Clicks the "Sign In with SSO" button on the KonaAi2.0 Login Page
     */
    async initiateSSOLogin() {
        this.logger.info('Initiating SSO Login flow from KonaAi2.0 Login Page...');
        // We need to load loginPage locators as well, or define the SSO button in ssoPage.yml
        // Assuming we added 'sso' to loginPage.yml, we can access it if we load it, or we just add it to ssoPage.yml
        // For simplicity, let's use a specific locator here or ensure ssoPage.yml has the button

        // Use the locator from ssoPage.yml if it exists, otherwise define it
        const ssoBtn = this.locators.buttons?.ssoLoginBtn || "//button[contains(text(), 'SSO')]";

        await this.actions.click(ssoBtn, 'SSO Sign In Button');
        this.logger.info('Clicked SSO Button, waiting for redirection...');
    }

    /**
     * Verifies that the SSO Button is visible on the login page
     */
    async verifySSOButtonVisible() {
        const ssoBtn = this.locators.buttons?.ssoLoginBtn || "//button[contains(text(), 'SSO')]";
        await this.page.locator(ssoBtn).waitFor({ state: 'visible', timeout: 5000 });
        this.logger.info('SSO Button is visible.');
    }

    /**
     * Verifies successful login by checking for dashboard elements
     */
    async verifyLoginSuccess() {
        this.logger.info('Verifying Login Success...');
        // Use locator from yaml if available, otherwise fallback
        const dashboardIndicator = this.locators.validation?.dashboardElement || "//div[@id='root']";
        await this.page.locator(dashboardIndicator).waitFor({ state: 'visible', timeout: 30000 });
        this.logger.info('Login Verified Successfully.');
    }

    /**
     * Verifies that the user remains logged in after reloading the page
     */
    async verifySessionPersistence() {
        this.logger.info('Verifying Session Persistence...');
        // 1. Reload the page
        await this.page.reload();
        await this.page.waitForLoadState('networkidle');

        // 2. Check for a common element that exists ONLY when logged in (e.g., Dashboard, Logout button)
        // Using a generic selector, replace with your actual Dashboard selector
        const dashboardIndicator = this.locators.validation?.dashboardElement || "//div[@id='root']";

        await this.page.locator(dashboardIndicator).waitFor({ state: 'visible', timeout: 15000 });
        this.logger.info('Session Persistence Verified: User is still logged in after reload.');
    }

    /**
     * Generates a TOTP token using the provided secret
     */
    generateTOTP(secret: string): string {
        const totp = new OTPAuth.TOTP({
            issuer: 'ACME',
            label: 'AzureAD',
            algorithm: 'SHA1',
            digits: 6,
            period: 30,
            secret: OTPAuth.Secret.fromBase32(secret)
        });
        return totp.generate();
    }

    /**
     * Handles Microsoft (Entra ID) Login Flow
     */
    async loginWithMicrosoft(username: string, pass: string, secret?: string) {
        this.logger.info('Starting Microsoft SSO Login...');

        // Click on the Microsoft Login button on your app (if applicable)
        // await this.actions.click(this.locators.buttons.microsoftBtn, 'Microsoft SSO Button');

        // Handle External Page
        await this.page.waitForURL(/login.microsoftonline.com/);

        // Enter Username
        await this.actions.fill(this.locators.providers.microsoft.username, username, 'Microsoft Email');
        await this.actions.click(this.locators.providers.microsoft.nextBtn, 'Next Button');

        // Enter Password
        await this.actions.fill(this.locators.providers.microsoft.password, pass, 'Microsoft Password');
        await this.actions.click(this.locators.providers.microsoft.signInBtn, 'Sign In Button');

        // Handle MFA if secret provided
        if (secret && secret.length > 0) {
            this.logger.info('MFA Secret provided, attempting to generate and enter TOTP...');
            await this.page.locator(this.locators.providers.microsoft.otpInput).waitFor({ state: 'visible', timeout: 5000 }).catch(() => {
                this.logger.warn('MFA Input found found, maybe not required?');
            });

            if (await this.page.locator(this.locators.providers.microsoft.otpInput).isVisible()) {
                const token = this.generateTOTP(secret);
                await this.actions.fill(this.locators.providers.microsoft.otpInput, token, 'MFA Code');
                await this.actions.click(this.locators.providers.microsoft.verifyBtn, 'Verify MFA Button');
            }
        }

        // Handle "Stay Signed In" prompt if it appears
        try {
            await this.page.locator(this.locators.providers.microsoft.staySignedInBtn).waitFor({ state: 'visible', timeout: 3000 });
            await this.actions.click(this.locators.providers.microsoft.staySignedInBtn, 'Stay Signed In - Yes');
        } catch (e) {
            this.logger.info('"Stay Signed In" prompt did not appear.');
        }

        await this.page.waitForURL(process.env.BASE_URL || 'https://konaai-dit.mykonaai.com', { timeout: 30000 });
        this.logger.info('Microsoft Login Completed.');
    }

    /**
     * Handles Okta Login Flow
     * @param expectFailure If true, waits for error message instead of success redirection
     */
    async loginWithOkta(username: string, pass: string, secret?: string, expectFailure: boolean = false) {
        this.logger.info(`Starting Okta SSO Login (Expect Failure: ${expectFailure})...`);

        // Click on Okta button if needed
        // await this.actions.click(this.locators.buttons.oktaBtn, 'Okta SSO Button');

        // Wait for Okta domain
        await this.page.waitForURL(/okta.com/);

        // Enter Credentials
        await this.actions.fill(this.locators.providers.okta.username, username, 'Okta Username');
        await this.actions.fill(this.locators.providers.okta.password, pass, 'Okta Password');
        await this.actions.click(this.locators.providers.okta.signInBtn, 'Okta Sign In');

        if (expectFailure) {
            // Wait for error message
            await this.page.locator(this.locators.providers.okta.error).waitFor({ state: 'visible', timeout: 5000 });
            this.logger.info('Verified Okta Login Failure as expected.');
            return;
        }

        // Handle MFA
        if (secret && secret.length > 0) {
            this.logger.info('Handling Okta MFA...');
            await this.page.locator(this.locators.providers.okta.otpInput).waitFor({ state: 'visible', timeout: 5000 });
            const token = this.generateTOTP(secret);
            await this.actions.fill(this.locators.providers.okta.otpInput, token, 'Okta MFA Code');
            await this.actions.click(this.locators.providers.okta.verifyBtn, 'Verify Button');
        }

        await this.page.waitForURL(process.env.BASE_URL || 'https://konaai-dit.mykonaai.com', { timeout: 30000 });
        this.logger.info('Okta Login Completed.');
    }

    /**
     * Handles Auth0 Login Flow
     */
    async loginWithAuth0(username: string, pass: string, secret?: string) {
        this.logger.info('Starting Auth0 SSO Login...');

        // await this.actions.click(this.locators.buttons.auth0Btn, 'Auth0 SSO Button');

        await this.page.waitForURL(/auth0/); // Adjust regex based on your auth0 domain

        await this.actions.fill(this.locators.providers.auth0.username, username, 'Auth0 Username');
        await this.actions.fill(this.locators.providers.auth0.password, pass, 'Auth0 Password');
        await this.actions.click(this.locators.providers.auth0.signInBtn, 'Auth0 Login Button');

        // Handle MFA
        if (secret && secret.length > 0) {
            this.logger.info('Handling Auth0 MFA...');
            await this.page.locator(this.locators.providers.auth0.otpInput).waitFor({ state: 'visible', timeout: 5000 });
            const token = this.generateTOTP(secret);
            await this.actions.fill(this.locators.providers.auth0.otpInput, token, 'Auth0 MFA Code');
            await this.actions.click(this.locators.providers.auth0.verifyBtn, 'Verify Button');
        }

        await this.page.waitForURL(process.env.BASE_URL || 'https://konaai-dit.mykonaai.com', { timeout: 30000 });
        this.logger.info('Auth0 Login Completed.');
    }

    /**
     * Handles Google Login Flow
     */
    async loginWithGoogle(username: string, pass: string, secret?: string) {
        this.logger.info('Starting Google SSO Login...');

        // await this.actions.click(this.locators.buttons.googleBtn, 'Google SSO Button');

        await this.page.waitForURL(/accounts.google.com/);

        // Username
        await this.actions.fill(this.locators.providers.google.username, username, 'Google Email');
        await this.actions.click(this.locators.providers.google.nextUsernameBtn, 'Next Button');

        // Password
        await this.actions.fill(this.locators.providers.google.password, pass, 'Google Password');
        await this.actions.click(this.locators.providers.google.nextPasswordBtn, 'Next Button');

        // Handle MFA
        if (secret && secret.length > 0) {
            this.logger.info('Handling Google MFA...');
            await this.page.locator(this.locators.providers.google.otpInput).waitFor({ state: 'visible', timeout: 5000 });
            const token = this.generateTOTP(secret);
            await this.actions.fill(this.locators.providers.google.otpInput, token, 'Google MFA Code');
            await this.actions.click(this.locators.providers.google.totpNextBtn, 'Verify Button');
        }

        await this.page.waitForURL(process.env.BASE_URL || 'https://konaai-dit.mykonaai.com', { timeout: 30000 });
        this.logger.info('Google Login Completed.');
    }
}
