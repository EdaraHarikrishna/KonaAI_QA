import { Page, expect } from '@playwright/test';
import { BasePage } from '@core/BasePage';
import { WaitTime } from '@utils/waitTime.util';
import { LoginPageLocators } from '../types/locators';

export class LoginPage extends BasePage<LoginPageLocators> {
  constructor(page: Page) {
    super(page);
    this.loadLocators('loginPage.yml');
  }

  async navigate() {
    await this.actions.navigateTo(process.env.BASE_URL || 'https://konaai-dit.mykonaai.com');
    await Promise.any([
      this.page.locator(this.locators.validation.logoText).waitFor({ state: 'visible', timeout: WaitTime.pageLoad }),
      this.page.locator(this.locators.validation.mainHeading).waitFor({ state: 'visible', timeout: WaitTime.pageLoad })
    ]).catch(() => this.logger.warn('Landing page indicators not found, proceeding anyway.'));
  }

  async login(username: string, pass: string) {
    this.logger.info('Starting login process...');
    await this.actions.fill(this.locators.fields.username, username, 'Email Field');
    await this.actions.fill(this.locators.fields.password, pass, 'Password Field');
    await this.actions.click(this.locators.buttons.login, 'Sign In Button');
    this.logger.info('Login process completed, waiting for authentication...');
  }

  async verifyLoginSuccess() {
    await this.actions.wait(WaitTime.animation);
    // Use waitForVisible (wrapped with healing) instead of raw expect
    await this.actions.waitForVisible(
      this.locators.validation.userName,
      'User Profile Icon (Login Success)',
      WaitTime.authentication
    );
  }

  async logout() {
    await this.actions.wait(WaitTime.interaction);
    await this.actions.click(this.locators.buttons.logout, 'Logout Button');
    await this.actions.wait(WaitTime.navigation); // Allow redirect to login page
  }

  async navigateBack() {
    await this.actions.goBack();
    await this.actions.wait(WaitTime.animation);
  }

  async navigateToProjects() {
    await this.page.goto('/projects');
  }

  async verifyRedirectToLogin() {
    await expect(this.page).toHaveURL(/.*login.*/);
  }

  async waitForAuditLogUpdate() {
    await this.page.waitForTimeout(2000);
  }

  async simulateLogoutFailure() {
    await this.page.route('**/logout', route => route.abort('failed'));
  }

  // --- Verification Methods ---
  async verifyStandardFieldsVisible() {
    await this.actions.waitForVisible(this.locators.fields.username, 'Username Field');
    await this.actions.waitForVisible(this.locators.fields.password, 'Password Field');
    await this.actions.waitForVisible(this.locators.buttons.login, 'Login Button');
    await expect(this.page.locator(this.locators.fields.password)).toHaveAttribute('type', 'password');
  }

  async fillPassword(password: string) {
    await this.actions.fill(this.locators.fields.password, password, 'Password Field');
  }

  async fillUsername(username: string) {
    await this.actions.fill(this.locators.fields.username, username, 'Username Field');
  }

  async verifyPasswordMasked(expectedValue: string) {
    const field = this.page.locator(this.locators.fields.password);
    await expect(field).toHaveAttribute('type', 'password');
    const val = field;
    await expect(val).toHaveValue(expectedValue);
  }

  async submitLogin() {
    await this.actions.click(this.locators.buttons.login, 'Submit Button');
  }

  async verifyInlineErrorVisible() {
    await this.actions.waitForVisible(this.locators.messages.inlineError, 'Inline Error Message');
  }

  async verifyLoginButtonEnabled(shouldBeEnabled: boolean) {
    const btn = this.page.locator(this.locators.buttons.login);
    if (shouldBeEnabled) {
      await expect(btn).toBeEnabled();
    } else {
      await expect(btn).toBeDisabled();
    }
  }

  async verifyGlobalErrorMessage(textRegex: RegExp | string) {
    await this.actions.executeWithHeal(async (loc) => {
      const element = typeof loc === 'string' ? this.page.locator(loc) : loc;
      await expect(element).toContainText(textRegex);
    }, this.locators.messages.error, 'Global Error Message');
  }

  async pasteContent(fieldType: 'username' | 'password', content: string) {
    const selector = fieldType === 'username' ? this.locators.fields.username : this.locators.fields.password;
    await this.page.locator(selector).focus();
    await this.page.keyboard.insertText(content);
  }

  async verifyFieldValue(fieldType: 'username' | 'password', expectedValue: string) {
    const selector = fieldType === 'username' ? this.locators.fields.username : this.locators.fields.password;
    await expect(this.page.locator(selector)).toHaveValue(expectedValue);
  }

  // --- ULA Methods ---
  async verifyULAVisible() {
    await this.actions.waitForVisible(this.locators.ula.modal, 'ULA Modal');
    await this.actions.waitForVisible(this.locators.ula.acceptButton, 'ULA Accept Button');
    await this.actions.waitForVisible(this.locators.ula.declineButton, 'ULA Decline Button');
  }

  async verifyULANotVisible() {
    await expect(this.page.locator(this.locators.ula.modal)).toBeHidden();
  }

  async declineULA() {
    await this.actions.click(this.locators.ula.declineButton, 'Decline ULA');
  }

  async acceptULA() {
    await this.page.locator(this.locators.ula.acceptCheckbox).check();
    await this.actions.click(this.locators.ula.acceptButton, 'Accept ULA');
  }

  async verifyULAScrollable() {
    const content = this.page.locator(this.locators.ula.content);
    const isScrollable = await content.evaluate((el: Element) => el.scrollHeight > el.clientHeight);
    expect(isScrollable).toBeTruthy();
  }

  // --- Logout Verifications ---
  async verifyLogoutButtonVisible() {
    await this.actions.waitForVisible(this.locators.buttons.logout, 'Logout Button');
  }

  async verifyLogoutButtonEnabled() {
    await expect(this.page.locator(this.locators.buttons.logout)).toBeEnabled();
  }

  async verifyLoginButtonVisible() {
    await this.actions.waitForVisible(this.locators.buttons.login, 'Login Button');
  }

  async verifyCredentialsCleared() {
    await expect(this.page.locator(this.locators.fields.username)).toBeEmpty();
    await expect(this.page.locator(this.locators.fields.password)).toBeEmpty();
  }
}
