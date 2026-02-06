import { test } from '@playwright/test';
import * as path from 'path';

test('Generate Framework Flow Image', async ({ page }) => {
    const htmlPath = path.join(process.cwd(), 'FRAMEWORK_STRUCTURE_VISUAL.html');
    const fileUrl = `file:///${htmlPath.replace(/\\/g, '/')}`;

    console.log(`Navigating to: ${fileUrl}`);
    await page.goto(fileUrl, { waitUntil: 'networkidle' });

    // Wait for rendering
    await page.waitForTimeout(2000);

    const element = page.locator('#capture');

    await element.screenshot({
        path: 'FRAMEWORK_STRUCTURE_VISUAL.png',
        type: 'jpeg',
        quality: 100,
        omitBackground: false
    });

    console.log('Image Generated Successfully: framework_architecture_flow.jpg');
});
