import { Page } from '@playwright/test';
import * as path from 'path';
import { logger as defaultLogger } from '@utils/logger.util';
import { Logger } from 'winston';
import { Actions } from '@utils/actions.util';
import { YamlUtil } from '@utils/yaml.util';
import { LocatorMapper } from '@utils/LocatorMapper';
import { LocatorMap } from '../types/locators';
import { SelfHealingEngine } from './SelfHealingEngine';

/**
 * BasePage - Handles page object construction and provides access to Actions utility
 * All page objects should extend this class
 */
export abstract class BasePage<T = any> {
  protected page: Page;
  protected locators!: T;
  protected logger: Logger;
  protected actions: Actions;
  protected locatorsSourceFile: string | null = null;

  constructor(page: Page) {
    this.page = page;
    this.logger = (page as any).logger || defaultLogger;
    this.actions = new Actions(page, this.logger);

    // Configure Self-Healing
    if (process.env.AUTO_HEAL === 'true') {
      this.actions.setHealer({
        heal: async (failedSelector: string, description: string, error?: Error) => {
          if (!this.locatorsSourceFile) return null;

          // 1. Find the YAML key for this selector
          const key = LocatorMapper.findKeyByValue(this.locators, failedSelector);

          return await SelfHealingEngine.analyzeAndHeal(
            this.page,
            failedSelector,
            error || new Error('Element not found'),
            'runtime',
            'unknown',
            this.locatorsSourceFile,
            key || undefined
          );
        }
      });
    }
  }

  /**
   * Automatically loads locators based on the provided YAML file name
   * @param yamlFileName - Name of the YAML file in the locators folder
   */
  protected loadLocators<K extends keyof LocatorMap>(yamlFileName: K): void {
    this.locatorsSourceFile = yamlFileName;
    this.locators = YamlUtil.loadLocatorFile(yamlFileName) as unknown as T;
  }

  /**
   * Returns current page URL
   */
  async getUrl(): Promise<string> {
    return this.page.url();
  }

  /**
   * Returns page title
   */
  async getTitle(): Promise<string> {
    return this.page.title();
  }

  /**
   * Take screenshot of current page
   */
  async takeScreenshot(name: string): Promise<string> {
    const screenshotPath = path.join('tests', 'logs', 'screenshots', `${name}_${Date.now()}.png`);
    await this.page.screenshot({ path: screenshotPath });
    return screenshotPath;
  }
}
