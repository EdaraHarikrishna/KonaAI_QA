import { Page, expect } from '@playwright/test';
import { BasePage } from '../../core/BasePage';
import { YamlUtil } from '../../utils/yaml.util';
import { DbUtil } from '../../utils/DbUtil';

export class ProjectSummaryPage extends BasePage {
  constructor(page: Page) {
    super(page);
    this.loadLocators('projectManagement/projectSummary.yml');
  }

  public get locatorsPublic() {
    return this.locators;
  }

  async navigate() {
    await this.actions.navigateTo('/project-management/summary');
  }

  async verifyTitle(title: string) {
    await expect(this.page.locator(this.locators.header.title)).toContainText(title);
  }

  async verifyDetail(fieldKey: string, expectedValue: string) {
    const locator = this.locators.details[fieldKey];
    if (!locator) throw new Error(`Locator not found for key: ${fieldKey}`);
    const element = this.page.locator(locator);
    await expect(element).toBeVisible();
    await expect(element).toContainText(expectedValue);
    this.logger.info(`Verified ${fieldKey}: ${expectedValue}`);
  }

  async clickEdit() {
    await this.actions.click(this.locators.buttons.edit, 'Edit Button');
  }

  async verifyEditButtonVisible() {
    await expect(this.page.locator(this.locators.buttons.edit)).toBeVisible();
  }

  async verifyEditButtonHidden() {
    await expect(this.page.locator(this.locators.buttons.edit)).toBeHidden();
  }
}


