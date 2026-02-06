import { chromium, Page } from '@playwright/test';
import { DomScanner } from '../tests/core/Scanner/domScanner';
import { LocatorGenerator } from '../tests/core/Scanner/locatorGenerator';
import { LocatorValidator } from '../tests/core/Scanner/locatorValidator';
import { NamingEngine } from '../tests/core/Scanner/namingEngine';
import { YamlWriter, ValidatedLocator } from '../tests/core/Generator/yamlWriter';
import { PageGenerator } from '../tests/core/Generator/pageGenerator';
import { SpecGenerator, TestStep } from '../tests/core/Generator/specGenerator';
import * as dotenv from 'dotenv';

dotenv.config();

/**
 * Discovery Runner Script
 * Orchestrates the full 10-step pipeline.
 */
async function runDiscovery(url: string, screenName: string) {
    console.log(`\n🚀 Starting Discovery for: ${screenName} at ${url}`);

    const browser = await chromium.launch({ headless: false });
    const context = await browser.newContext();
    const page = await context.newPage();

    // 1. Navigate
    await page.goto(url);
    await page.waitForLoadState('networkidle');

    // 2. Scan
    const elements = await DomScanner.scan(page);
    console.log(`🔍 Scanned ${elements.length} functional elements.`);

    const validatedLocators: ValidatedLocator[] = [];

    // 3-5. Generate, Validate, and Name
    for (const el of elements) {
        const candidates = LocatorGenerator.generateCandidates(el);
        const key = NamingEngine.generateKey(screenName, el);

        for (const candidate of candidates) {
            const isValid = await LocatorValidator.validate(page, candidate);
            if (isValid) {
                validatedLocators.push({
                    key,
                    strategy: candidate.strategy,
                    selector: candidate.selector
                });
                break; // Only store the highest ranked valid locator
            }
        }
    }

    // 6. Save YAML
    YamlWriter.write(screenName, validatedLocators);

    // 7. Generate Page Object
    PageGenerator.generate(screenName);

    // 8. Generate Spec (Dummy example, would normally read from a file)
    const dummySteps: TestStep[] = [
        { step: 1, screen: screenName, action: 'fill', key: `${screenName}.username.input`, value: 'testuser' },
        { step: 2, screen: screenName, action: 'click', key: `${screenName}.login.button` }
    ];
    SpecGenerator.generate(`${screenName}AutoTest`, dummySteps);

    console.log(`\n✨ Discovery Complete!`);
    console.log(`📂 Created:`);
    console.log(`  - tests/generated/locators/${screenName}.locators.yml`);
    console.log(`  - tests/generated/pages/${screenName}Page.ts`);
    console.log(`  - tests/generated/specs/${screenName}AutoTest.spec.ts`);

    await browser.close();
}

// Example usage: npx ts-node scripts/discoveryRunner.ts <url> <name>
const [url, name] = process.argv.slice(2);
if (url && name) {
    runDiscovery(url, name).catch(console.error);
} else {
    console.log('Usage: npx ts-node scripts/discoveryRunner.ts <url> <screenName>');
}
