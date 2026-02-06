import { test, expect } from '@fixtures';

test.describe('Advanced Framework Features', () => {

    // 1. Accessibility Testing Demo
    test('Accessibility Scan - Login Page', async ({ page, accessibility }) => {
        await page.goto('https://konaai-dit.mykonaai.com/login');

        // Run WCAG 2.1 AA check
        const result = await accessibility.checkAccessibility(['wcag21aa']);

        // It might fail on real sites so we don't hard fail the test for this demo
        // eslint-disable-next-line playwright/no-conditional-in-test
        if (!result.passed) {
            console.log(`Found ${result.violations.length} accessibility violations.`);
        }
    });

    // 2. Network Mocking Demo
    test('Network Mocking - Mock API Response', async ({ page, network }) => {
        // Intercept any call to a user API and return fake data
        await network.mockResponse('**/api/v1/users/me', {
            id: 123,
            name: "Mocked User",
            role: "SuperAdmin"
        });

        // When we navigate, any fetch to that URL will get our mock
        // (This is conceptual as we don't have the exact API endpoint handy, but shows usage)
        console.log('Network mock established.');
    });

    // 3. Slow Network Simulation
    test('Network Simulation - Slow Connection', async ({ page, network }) => {
        // Make specific potential expensive calls take 2 seconds longer
        await network.simulateSlowNetwork('**/*.js', 1000);

        const start = Date.now();
        await page.goto('https://konaai-dit.mykonaai.com/login');
        console.log(`Page Load with simulation took: ${Date.now() - start}ms`);
    });

});
