import { Page } from '@playwright/test';
import { BasePage } from '../core/BasePage';
import { Env } from '../../config/env.util';
import { WaitTime } from '../utils/waitTime.util';

export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
    this.loadLocators('loginPage.yml');
  }

  async navigate() {
    await this.actions.navigateTo(Env.BASE_URL);
    // Wait for page load indicators
    await Promise.any([
        this.page.locator(this.locators.validation.logoText).waitFor({ state: 'visible', timeout: WaitTime.pageLoad }),
        this.page.locator(this.locators.validation.mainHeading).waitFor({ state: 'visible', timeout: WaitTime.pageLoad })
    ]).catch(() => this.logger.warn('Landing page indicators not found, proceeding anyway.'));
  }

  async login(username: string, pass: string) {
    this.logger.info('Starting login process...');
    
    // Step 1: Enter email
    this.logger.info('Step 1: Entering email address');
    await this.actions.fill(this.locators.fields.username, username, 'Email Field');
    // Wait time already added in Actions.fill() - WaitTime.validation (1500ms)
    
    // Step 2: Enter password
    this.logger.info('Step 2: Entering password');
    await this.actions.fill(this.locators.fields.password, pass, 'Password Field');
    // Wait time already added in Actions.fill() - WaitTime.validation (1500ms)
    
    // Step 3: Click Sign In button
    this.logger.info('Step 3: Clicking Sign In button');
    await this.actions.click(this.locators.buttons.login, 'Sign In Button');
    // Wait time already added in Actions.click() - WaitTime.interaction (1000ms)
    
    this.logger.info('Login process completed, waiting for authentication...');
  }

  async verifyLoginSuccess() {
      await this.page.locator(this.locators.validation.userName).waitFor({ state: 'visible' });
  }

  async logout() {
      await this.actions.click(this.locators.buttons.logout, 'Logout Button');
  }
}
