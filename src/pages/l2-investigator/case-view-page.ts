import { Page } from '@playwright/test';
import { Logger } from 'winston';
import { BasePage } from '../../core/base-page';
import { LocatorLoader } from '../../core/locator-loader';

export class L2CaseViewPage extends BasePage {
    constructor(page: Page, logger: Logger) {
        const locators = LocatorLoader.load('l2-investigator/case-view.yml');
        super(page, logger, locators);
    }

    async goto(caseId: string) {
        await this.navigateTo(`/investigation/case/${caseId}`);
    }

    async getCaseSeverity(): Promise<string> {
        return await this.getText(this.locators.caseDetails.severity, 'Case Severity');
    }

    async escalateCase() {
        await this.click(this.locators.actions.escalateBtn, 'Escalate Button');
    }
}
