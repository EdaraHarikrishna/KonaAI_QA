import { Page } from '@playwright/test';
import * as path from 'path';
import { logger as defaultLogger } from '../utils/logger.util';
import { Logger } from 'winston';
import { Actions } from '../utils/actions.util';
import { YamlUtil } from '../utils/yaml.util';
import { LocatorMapper } from '../utils/LocatorMapper';
import { Env } from '../../config/env.util';

/**
 * BasePage - Handles page object construction and provides access to Actions utility
 * All page objects should extend this class
 */
export abstract class BasePage {
  protected page: Page;
  protected locators: any;
  protected logger: Logger;
  protected actions: Actions;
  protected locatorsSourceFile: string = '';

  constructor(page: Page) {
    this.page = page;
    // @ts-ignore
    this.logger = (page as any).logger || defaultLogger;
    this.actions = new Actions(page, this.logger);

    // Configure Self-Healing
    if (Env.AUTO_HEAL) {
      this.actions.setHealer({
        heal: async (failedSelector: string, description: string) => {
          if (!this.locatorsSourceFile) return null;

          // 1. Find the YAML key for this selector
          const key = LocatorMapper.findKeyByValue(this.locators, failedSelector);

          if (key) {
            this.logger.info(`🩹 Healing context found: ${this.locatorsSourceFile} -> ${key}`);
            // 2. Attempt to map a new element
            const newSelector = await LocatorMapper.mapElement(
              this.page,
              this.locatorsSourceFile,
              key,
              description
            );

            // 3. Update local cache if successful so subsequent calls work immediately
            if (newSelector) {
              // Rough update of local object (nested update omitted for brevity, but LocatorMapper updates disk)
              // A full reload might be better but costly.
              this.loadLocators(this.locatorsSourceFile);
              return newSelector;
            }
          }
          return null;
        }
      });
    }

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
    this.locatorsSourceFile = path.join('tests', 'locators', fileName); // Store relative path for Mapper
    this.locators = YamlUtil.loadLocatorFile(fileName);
    this.logger.info(`Loaded locators from: ${fileName}`);
  }
}


