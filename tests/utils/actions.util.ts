import { Page, Locator, expect } from '@playwright/test';
import { WaitTime } from './waitTime.util';
import { Logger } from 'winston';

export interface Healer {
  heal(failedSelector: string, description: string): Promise<string | null>;
}

/**
 * Comprehensive Actions Utility for Playwright Web Automation
 * Contains all common web application actions
 */
export class Actions {
  private page: Page;
  private logger: Logger;
  private healer?: Healer;

  constructor(page: Page, logger: Logger) {
    this.page = page;
    this.logger = logger;
  }

  public setHealer(healer: Healer) {
    this.healer = healer;
  }

  /**
   * Wrapper to execute actions with Self-Healing capabilities
   */
  public async executeWithHeal<T>(
    action: (selector: string | Locator) => Promise<T>,
    locator: string | Locator | null | undefined,
    description: string
  ): Promise<T> {
    try {
      // Normalize null/undefined to empty string for consistent handling
      const locatorString = (typeof locator === 'string' || locator === null || locator === undefined) ? (locator || '') : locator;

      // 1. Check for empty/missing locator string
      if (typeof locatorString === 'string' && (!locatorString || locatorString.trim() === '')) {
        this.logger.warn(`⚠️ Locator for '${description}' is empty or missing. Triggering Auto-Discovery...`);
        throw new Error('Locator is empty');
      }

      return await action(locatorString as string | Locator);
    } catch (error) {
      // Check if healing is applicable
      const isStringOrEmpty = typeof locator === 'string' || locator === null || locator === undefined;

      if (this.healer && isStringOrEmpty) {
        const brokenLocator = (locator as string) || ''; // Use empty string for nulls
        this.logger.warn(`⚠️ Action failed on '${description}'. Attempting Self-Healing...`);

        const newSelector = await this.healer.heal(brokenLocator, description);

        if (newSelector) {
          this.logger.info(`✅ Healing successful! Retrying action with new selector: ${newSelector}`);
          return await action(newSelector);
        } else {
          this.logger.error(`❌ Self-Healing failed for '${description}'.`);
          this.logger.error(`This step XPath is not working, and the XPath is also not there (could not auto-discover). Check manually.`);
        }
      }
      throw error;
    }
  }

  // ==================== NAVIGATION ACTIONS ====================

  async navigateTo(url: string): Promise<void> {
    this.logger.info(`Navigating to: ${url}`);
    await this.page.goto(url);
    await this.page.waitForLoadState('networkidle', { timeout: WaitTime.navigation });
    this.logger.info(`Successfully navigated to: ${url}`);
  }

  async reload(): Promise<void> {
    this.logger.info('Reloading page');
    await this.page.reload();
    await this.page.waitForTimeout(WaitTime.navigation);
  }

  async goBack(): Promise<void> {
    this.logger.info('Navigating back');
    await this.page.goBack();
    await this.page.waitForTimeout(WaitTime.navigation);
  }

  async goForward(): Promise<void> {
    this.logger.info('Navigating forward');
    await this.page.goForward();
    await this.page.waitForTimeout(WaitTime.navigation);
  }

  // ==================== CLICK ACTIONS ====================

  async click(locator: string | Locator, description: string): Promise<void> {
    this.logger.info(`Clicking: ${description}`);
    await this.executeWithHeal(async (loc) => {
      const element = typeof loc === 'string' ? this.page.locator(loc) : loc;
      await element.click();
      await this.page.waitForTimeout(WaitTime.interaction);
    }, locator, description);
    this.logger.info(`Successfully clicked: ${description}`);
  }

  async doubleClick(locator: string | Locator, description: string): Promise<void> {
    this.logger.info(`Double clicking: ${description}`);
    await this.executeWithHeal(async (loc) => {
      const element = typeof loc === 'string' ? this.page.locator(loc) : loc;
      await element.dblclick();
      await this.page.waitForTimeout(WaitTime.interaction);
    }, locator, description);
    this.logger.info(`Successfully double clicked: ${description}`);
  }

  async rightClick(locator: string | Locator, description: string): Promise<void> {
    this.logger.info(`Right clicking: ${description}`);
    await this.executeWithHeal(async (loc) => {
      const element = typeof loc === 'string' ? this.page.locator(loc) : loc;
      await element.click({ button: 'right' });
      await this.page.waitForTimeout(WaitTime.interaction);
    }, locator, description);
    this.logger.info(`Successfully right clicked: ${description}`);
  }

  async clickAndHold(locator: string | Locator, description: string, duration: number = 1000): Promise<void> {
    this.logger.info(`Click and hold: ${description}`);
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    await element.click({ delay: duration });
    this.logger.info(`Successfully clicked and held: ${description}`);
  }

  // ==================== INPUT ACTIONS ====================

  async fill(locator: string | Locator, value: string, description: string): Promise<void> {
    this.logger.info(`Filling ${description} with: "${value}"`);
    await this.executeWithHeal(async (loc) => {
      const element = typeof loc === 'string' ? this.page.locator(loc) : loc;
      await element.clear();
      await element.fill(value);
      await this.page.waitForTimeout(WaitTime.validation);
    }, locator, description);
    this.logger.info(`Successfully filled: ${description}`);
  }

  async type(locator: string | Locator, text: string, description: string, delay: number = 100): Promise<void> {
    this.logger.info(`Typing in ${description}: "${text}"`);
    await this.executeWithHeal(async (loc) => {
      const element = typeof loc === 'string' ? this.page.locator(loc) : loc;
      await element.pressSequentially(text, { delay }); // Updated to pressSequentially for newer Playwright
      await this.page.waitForTimeout(WaitTime.validation);
    }, locator, description);
    this.logger.info(`Successfully typed in: ${description}`);
  }

  async clear(locator: string | Locator, description: string): Promise<void> {
    this.logger.info(`Clearing: ${description}`);
    await this.executeWithHeal(async (loc) => {
      const element = typeof loc === 'string' ? this.page.locator(loc) : loc;
      await element.clear();
      await this.page.waitForTimeout(WaitTime.interaction);
    }, locator, description);
    this.logger.info(`Successfully cleared: ${description}`);
  }

  async pressKey(key: string, description: string = ''): Promise<void> {
    this.logger.info(`Pressing key: ${key} ${description}`);
    await this.page.keyboard.press(key);
    await this.page.waitForTimeout(WaitTime.interaction);
  }

  async pressKeys(keys: string[], description: string = ''): Promise<void> {
    this.logger.info(`Pressing keys: ${keys.join('+')} ${description}`);
    for (const key of keys) {
      await this.page.keyboard.down(key);
    }
    for (const key of keys.reverse()) {
      await this.page.keyboard.up(key);
    }
    await this.page.waitForTimeout(WaitTime.interaction);
  }

  // ==================== DROPDOWN/SELECT ACTIONS ====================

  async selectByValue(locator: string | Locator, value: string, description: string): Promise<void> {
    this.logger.info(`Selecting by value in ${description}: ${value}`);
    await this.executeWithHeal(async (loc) => {
      const element = typeof loc === 'string' ? this.page.locator(loc) : loc;
      await element.selectOption({ value });
      await this.page.waitForTimeout(WaitTime.interaction);
    }, locator, description);
    this.logger.info(`Successfully selected: ${value}`);
  }

  async selectByLabel(locator: string | Locator, label: string, description: string): Promise<void> {
    this.logger.info(`Selecting by label in ${description}: ${label}`);
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    await element.selectOption({ label });
    await this.page.waitForTimeout(WaitTime.interaction);
    this.logger.info(`Successfully selected: ${label}`);
  }

  async selectByIndex(locator: string | Locator, index: number, description: string): Promise<void> {
    this.logger.info(`Selecting by index in ${description}: ${index}`);
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    await element.selectOption({ index });
    await this.page.waitForTimeout(WaitTime.interaction);
    this.logger.info(`Successfully selected index: ${index}`);
  }

  // ==================== CHECKBOX/RADIO ACTIONS ====================

  async check(locator: string | Locator, description: string): Promise<void> {
    this.logger.info(`Checking: ${description}`);
    await this.executeWithHeal(async (loc) => {
      const element = typeof loc === 'string' ? this.page.locator(loc) : loc;
      await element.check();
      await this.page.waitForTimeout(WaitTime.interaction);
    }, locator, description);
    this.logger.info(`Successfully checked: ${description}`);
  }

  async uncheck(locator: string | Locator, description: string): Promise<void> {
    this.logger.info(`Unchecking: ${description}`);
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    await element.uncheck();
    await this.page.waitForTimeout(WaitTime.interaction);
    this.logger.info(`Successfully unchecked: ${description}`);
  }

  async toggleCheckbox(locator: string | Locator, description: string): Promise<void> {
    this.logger.info(`Toggling checkbox: ${description}`);
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    const isChecked = await element.isChecked();
    if (isChecked) {
      await element.uncheck();
    } else {
      await element.check();
    }
    await this.page.waitForTimeout(WaitTime.interaction);
    this.logger.info(`Successfully toggled: ${description}`);
  }

  // ==================== HOVER/MOUSE ACTIONS ====================

  async hover(locator: string | Locator, description: string): Promise<void> {
    this.logger.info(`Hovering over: ${description}`);
    await this.executeWithHeal(async (loc) => {
      const element = typeof loc === 'string' ? this.page.locator(loc) : loc;
      await element.hover();
      await this.page.waitForTimeout(WaitTime.animation);
    }, locator, description);
    this.logger.info(`Successfully hovered: ${description}`);
  }

  async dragAndDrop(sourceLocator: string | Locator, targetLocator: string | Locator, description: string): Promise<void> {
    this.logger.info(`Drag and drop: ${description}`);
    const source = typeof sourceLocator === 'string' ? this.page.locator(sourceLocator) : sourceLocator;
    const target = typeof targetLocator === 'string' ? this.page.locator(targetLocator) : targetLocator;
    await source.dragTo(target);
    await this.page.waitForTimeout(WaitTime.interaction);
    this.logger.info(`Successfully dragged and dropped: ${description}`);
  }

  // ==================== WAIT ACTIONS ====================

  async waitForVisible(locator: string | Locator, description: string, timeout: number = WaitTime.pageLoad): Promise<void> {
    this.logger.info(`Waiting for visible: ${description}`);
    await this.executeWithHeal(async (loc) => {
      const element = typeof loc === 'string' ? this.page.locator(loc) : loc;
      await element.waitFor({ state: 'visible', timeout });
    }, locator, description);
    this.logger.info(`Element visible: ${description}`);
  }

  async waitForHidden(locator: string | Locator, description: string, timeout: number = WaitTime.pageLoad): Promise<void> {
    this.logger.info(`Waiting for hidden: ${description}`);
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    await element.waitFor({ state: 'hidden', timeout });
    this.logger.info(`Element hidden: ${description}`);
  }

  async waitForEnabled(locator: string | Locator, description: string, timeout: number = WaitTime.pageLoad): Promise<void> {
    this.logger.info(`Waiting for enabled: ${description}`);
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    await element.waitFor({ state: 'attached', timeout });
    await expect(element).toBeEnabled({ timeout });
    this.logger.info(`Element enabled: ${description}`);
  }

  async waitForText(locator: string | Locator, text: string, description: string, timeout: number = WaitTime.pageLoad): Promise<void> {
    this.logger.info(`Waiting for text "${text}" in: ${description}`);
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    await expect(element).toContainText(text, { timeout });
    this.logger.info(`Text found: ${description}`);
  }

  async wait(duration: number): Promise<void> {
    this.logger.info(`Waiting for: ${duration}ms`);
    await this.page.waitForTimeout(duration);
  }

  // ==================== GET/RETRIEVE ACTIONS ====================

  async getText(locator: string | Locator, description: string = ''): Promise<string> {
    this.logger.info(`Getting text from: ${description}`);
    const text = await this.executeWithHeal(async (loc) => {
      const element = typeof loc === 'string' ? this.page.locator(loc) : loc;
      return await element.innerText();
    }, locator, description);
    this.logger.info(`Retrieved text: "${text}"`);
    return text;
  }

  async getValue(locator: string | Locator, description: string = ''): Promise<string> {
    this.logger.info(`Getting value from: ${description}`);
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    const value = await element.inputValue();
    this.logger.info(`Retrieved value: "${value}"`);
    return value;
  }

  async getAttribute(locator: string | Locator, attribute: string, description: string = ''): Promise<string | null> {
    this.logger.info(`Getting attribute "${attribute}" from: ${description}`);
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    const value = await element.getAttribute(attribute);
    this.logger.info(`Retrieved attribute: "${value}"`);
    return value;
  }

  async getCount(locator: string | Locator, description: string = ''): Promise<number> {
    this.logger.info(`Getting count of: ${description}`);
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    const count = await element.count();
    this.logger.info(`Count: ${count}`);
    return count;
  }

  // ==================== VERIFICATION ACTIONS ====================

  async isVisible(locator: string | Locator, description: string = ''): Promise<boolean> {
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    const visible = await element.isVisible();
    this.logger.info(`${description} visible: ${visible}`);
    return visible;
  }

  async isEnabled(locator: string | Locator, description: string = ''): Promise<boolean> {
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    const enabled = await element.isEnabled();
    this.logger.info(`${description} enabled: ${enabled}`);
    return enabled;
  }

  async isChecked(locator: string | Locator, description: string = ''): Promise<boolean> {
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    const checked = await element.isChecked();
    this.logger.info(`${description} checked: ${checked}`);
    return checked;
  }

  // ==================== FILE UPLOAD ACTIONS ====================

  async uploadFile(locator: string | Locator, filePath: string, description: string): Promise<void> {
    this.logger.info(`Uploading file to ${description}: ${filePath}`);
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    await element.setInputFiles(filePath);
    await this.page.waitForTimeout(WaitTime.heavyOperation);
    this.logger.info(`Successfully uploaded file: ${filePath}`);
  }

  async uploadMultipleFiles(locator: string | Locator, filePaths: string[], description: string): Promise<void> {
    this.logger.info(`Uploading multiple files to ${description}`);
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    await element.setInputFiles(filePaths);
    await this.page.waitForTimeout(WaitTime.heavyOperation);
    this.logger.info(`Successfully uploaded ${filePaths.length} files`);
  }

  // ==================== SCROLL ACTIONS ====================

  async scrollToElement(locator: string | Locator, description: string): Promise<void> {
    this.logger.info(`Scrolling to: ${description}`);
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    await element.scrollIntoViewIfNeeded();
    await this.page.waitForTimeout(WaitTime.animation);
    this.logger.info(`Scrolled to: ${description}`);
  }

  async scrollToTop(): Promise<void> {
    this.logger.info('Scrolling to top');
    await this.page.evaluate(() => window.scrollTo(0, 0));
    await this.page.waitForTimeout(WaitTime.animation);
  }

  async scrollToBottom(): Promise<void> {
    this.logger.info('Scrolling to bottom');
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await this.page.waitForTimeout(WaitTime.animation);
  }

  // ==================== ALERT/DIALOG ACTIONS ====================

  async acceptAlert(): Promise<void> {
    this.logger.info('Accepting alert');
    this.page.once('dialog', async dialog => {
      this.logger.info(`Alert message: ${dialog.message()}`);
      await dialog.accept();
    });
  }

  async dismissAlert(): Promise<void> {
    this.logger.info('Dismissing alert');
    this.page.once('dialog', async dialog => {
      this.logger.info(`Alert message: ${dialog.message()}`);
      await dialog.dismiss();
    });
  }

  async getAlertText(): Promise<string> {
    return new Promise((resolve) => {
      this.page.once('dialog', async dialog => {
        const message = dialog.message();
        this.logger.info(`Alert text: ${message}`);
        await dialog.accept();
        resolve(message);
      });
    });
  }

  // ==================== FRAME/IFRAME ACTIONS ====================

  async switchToFrame(frameLocator: string): Promise<void> {
    this.logger.info(`Switching to frame: ${frameLocator}`);
    const frame = this.page.frameLocator(frameLocator);
    this.logger.info('Switched to frame');
  }

  // ==================== SCREENSHOT ACTIONS ====================

  async takeScreenshot(fileName: string): Promise<void> {
    this.logger.info(`Taking screenshot: ${fileName}`);
    await this.page.screenshot({ path: fileName, fullPage: true });
    this.logger.info(`Screenshot saved: ${fileName}`);
  }

  async takeElementScreenshot(locator: string | Locator, fileName: string): Promise<void> {
    this.logger.info(`Taking element screenshot: ${fileName}`);
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    await element.screenshot({ path: fileName });
    this.logger.info(`Element screenshot saved: ${fileName}`);
  }
}
