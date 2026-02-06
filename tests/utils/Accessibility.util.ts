
import { Page, TestInfo } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { logger } from './logger.util';

export class AccessibilityAnalyzer {
    private page: Page;
    private testInfo: TestInfo;

    constructor(page: Page, testInfo: TestInfo) {
        this.page = page;
        this.testInfo = testInfo;
    }

    /**
     * Scans the current page for WCAG violations
     * @param specificTag - Optional: only scan specific tags (e.g. ['wcag2a', 'wcag2aa'])
     */
    async checkAccessibility(specificTags: string[] = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']) {
        logger.info(`♿ Running Accessibility Check on: ${this.page.url()}`);

        try {
            const accessibilityScanResults = await new AxeBuilder({ page: this.page })
                .withTags(specificTags)
                .analyze();

            if (accessibilityScanResults.violations.length > 0) {
                const report = accessibilityScanResults.violations.map(v => ({
                    id: v.id,
                    description: v.description,
                    impact: v.impact,
                    nodes: v.nodes.length
                }));

                logger.warn(`⚠️ Accessibility Violations Found: ${JSON.stringify(report, null, 2)}`);

                // Attach full report to test results
                await this.testInfo.attach('accessibility-scan-results', {
                    body: JSON.stringify(accessibilityScanResults.violations, null, 2),
                    contentType: 'application/json'
                });

                return {
                    passed: false,
                    violations: accessibilityScanResults.violations
                };
            }

            logger.info('✅ Accessibility Check Passed');
            return { passed: true, violations: [] };

        } catch (error) {
            logger.error(`Failed to run axe-core: ${(error as Error).message}`);
            return { passed: false, violations: [] };
        }
    }
}
