import { Page } from '@playwright/test';
import { logger as defaultLogger } from '../utils/logger.util';
import { Logger } from 'winston';
import { Actions } from '../utils/actions.util';
import { YamlUtil } from '../utils/yaml.util';

/**
 * BasePage - Handles page object construction and provides access to Actions utility
 * All page objects should extend this class
 */
export abstract class BasePage {
  protected page: Page;
  protected locators: any;
  protected logger: Logger;
  protected actions: Actions;

  constructor(page: Page) {
    this.page = page;
    // @ts-ignore
    this.logger = (page as any).logger || defaultLogger;
    this.actions = new Actions(page, this.logger);
    this.logger.info(`${this.constructor.name} initialized`);
  }

  /**
   * Static factory method to create page instances
   * Use this in spec files instead of 'new PageClass(page)'
   * @example const loginPage = BasePage.create(LoginPage, page);
   */
  static create<T extends BasePage>(
    PageClass: new (page: Page) => T,
    page: Page
  ): T {
    return new PageClass(page);
  }

  /**
   * Load locators from YAML file
   * Call this in page constructor
   */
  protected loadLocators(fileName: string): void {
    this.locators = YamlUtil.loadLocatorFile(fileName);
    this.logger.info(`Loaded locators from: ${fileName}`);
  }
}

