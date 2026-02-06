import * as fs from 'fs';
import * as path from 'path';

export interface TestStep {
    step: number;
    screen: string;
    action: 'click' | 'fill' | 'check' | 'select' | 'verify';
    key: string;
    value?: string;
}

/**
 * Step 7/8: Spec Generator
 * Converts manual test steps into a runnable Playwright spec file.
 */
export class SpecGenerator {
    static generate(testName: string, steps: TestStep[]) {
        const screens = [...new Set(steps.map(s => s.screen))];

        const imports = screens.map(s => {
            const className = s.charAt(0).toUpperCase() + s.slice(1) + 'Page';
            return `import { ${className} } from '../pages/${className}';`;
        }).join('\n');

        const pageInits = screens.map(s => {
            const className = s.charAt(0).toUpperCase() + s.slice(1) + 'Page';
            return `    const ${s}Page = new ${className}(page);`;
        }).join('\n');

        const testBody = steps.map(s => {
            const pageVar = `${s.screen}Page`;
            const locatorKey = s.key; // e.g., 'login.username.input'

            switch (s.action) {
                case 'click': return `    await ${pageVar}.actions.click('${locatorKey}', 'Step ${s.step}: Click ${s.key}');`;
                case 'fill': return `    await ${pageVar}.actions.fill('${locatorKey}', '${s.value}', 'Step ${s.step}: Fill ${s.key}');`;
                case 'verify': return `    await ${pageVar}.actions.waitForVisible('${locatorKey}', 'Step ${s.step}: Verify ${s.key} visible');`;
                default: return `    // Unsupported step action: ${s.action}`;
            }
        }).join('\n');

        const template = `import { test, expect } from '@playwright/test';
${imports}

test.describe('${testName}', () => {
  test('Auto-generated flow for ${testName}', async ({ page }) => {
${pageInits}

${testBody}
  });
});
`;

        const dir = path.join(process.cwd(), 'tests', 'generated', 'specs');
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

        const filePath = path.join(dir, `${testName}.spec.ts`);
        fs.writeFileSync(filePath, template, 'utf8');
        console.log(`✅ Generated Spec: ${filePath}`);
    }
}
