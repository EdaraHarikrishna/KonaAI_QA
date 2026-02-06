import * as fs from 'fs';
import * as path from 'path';

/**
 * Step 7: Page Object Generator
 * Generates production-ready Page Object files extending BasePage.
 */
export class PageGenerator {
    static generate(screenName: string) {
        const className = screenName.charAt(0).toUpperCase() + screenName.slice(1) + 'Page';
        const yamlFile = `${screenName}.locators.yml`;

        const template = `import { Page } from '@playwright/test';
import { BasePage } from '../core/BasePage';

/**
 * Auto-generated Page Object for ${screenName}
 */
export class ${className} extends BasePage {
  constructor(page: Page) {
    super(page);
    this.loadLocators('${yamlFile}');
  }

  // Example of generated action
  async performAction(actionName: string) {
    this.logger.info(\`Performing \${actionName} on ${screenName}\`);
    // Generator logic would add specific methods here based on functional elements
  }
}
`;

        const dir = path.join(process.cwd(), 'tests', 'generated', 'pages');
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

        const filePath = path.join(dir, `${className}.ts`);
        fs.writeFileSync(filePath, template, 'utf8');
        console.log(`✅ Generated Page Object: ${filePath}`);
    }
}
