import { Page, expect } from '@playwright/test';
import { BasePage } from '../../core/BasePage';
import { YamlUtil } from '../../utils/yaml.util';
import { DbUtil } from '../../utils/DbUtil';

export class ClientCreatePage extends BasePage {
    constructor(page: Page) {
        super(page);
        this.loadLocators('organisation/clientCreate.yml');
    }

    public get locatorsPublic() {
        return this.locators;
    }

    async clickCreateClient() {
        await this.actions.click(this.locators.list.createButton, 'Create Client Button');
    }

    async verifyModalVisible() {
        await this.actions.waitForVisible(this.locators.form.modal, 'Create Client Modal');
        await expect(this.page.locator(this.locators.form.title)).toBeVisible();
    }

    async fillClientForm(data: any) {
        this.logger.info(`Filling Client Form with: ${JSON.stringify(data)}`);

        if (data.clientName) {
            await this.actions.fill(this.locators.form.clientName, data.clientName, 'Client Name');
        }
        if (data.clientId) {
            await this.actions.fill(this.locators.form.clientId, data.clientId, 'Client ID');
        }
        if (data.description) {
            await this.actions.fill(this.locators.form.description, data.description, 'Description');
        }
        if (data.region) {
            await this.page.locator(this.locators.form.region).selectOption(data.region).catch(() => {
                // Fallback if not select
                void this.actions.fill(this.locators.form.region, data.region, 'Region');
            });
        }
        if (data.contactEmail) {
            await this.actions.fill(this.locators.form.contactEmail, data.contactEmail, 'Contact Email');
        }
    }

    async submitForm() {
        await this.actions.click(this.locators.buttons.save, 'Save Client');
    }

    async clickCancel() {
        await this.actions.click(this.locators.buttons.cancel, 'Cancel Button');
    }

    async verifySuccessToast(message: string = 'created successfully') {
        const toast = this.page.locator(this.locators.messages.successToast);
        await expect(toast).toBeVisible();
        await expect(toast).toContainText(message);
    }

    async verifyValidationError(text: string) {
        const error = this.page.locator(this.locators.messages.fieldError);
        await expect(error).toContainText(text);
    }

    async verifyModalHidden() {
        await expect(this.page.locator(this.locators.form.modal)).toBeHidden();
    }
}

