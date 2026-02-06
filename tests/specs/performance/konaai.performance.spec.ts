import { test, expect } from '@fixtures';
import { PerformanceMonitor } from '@utils/PerformanceMonitor';

/**
 * Performance Testing for KonaAI Application
 * 
 * These tests ensure the application meets performance standards:
 * - Page load times
 * - Core Web Vitals (LCP, FID, CLS)
 * - Interaction responsiveness
 * - Resource optimization
 */

test.describe('KonaAI Performance Tests', () => {
    let perfMonitor: PerformanceMonitor;

    test.beforeEach(() => {
        perfMonitor = new PerformanceMonitor();
    });

    test('Login page loads within 3 seconds', async ({ page }) => {
        const metrics = await perfMonitor.measurePageLoad(
            page,
            'https://konaai-dit.mykonaai.com/login'
        );

        // Assert load time
        expect(metrics.loadTime).toBeLessThan(3000);

        // Assert Core Web Vitals
        expect(metrics.firstContentfulPaint).toBeLessThan(1800); // < 1.8s (Good)
        expect(metrics.largestContentfulPaint).toBeLessThan(2500); // < 2.5s (Good)
        expect(metrics.cumulativeLayoutShift).toBeLessThan(0.1); // < 0.1 (Good)

        // Log report
        console.log(perfMonitor.generateReport(metrics));
    });

    test('Dashboard loads within performance budget', async ({ page }) => {
        // Login first
        await page.goto('https://konaai-dit.mykonaai.com/login');
        await page.fill('[name="email"]', 'admin@konaai.com');
        await page.fill('[name="password"]', 'Admin@123');
        await page.click('button[type="submit"]');
        await page.waitForURL('**/dashboard');

        // Measure dashboard performance
        const metrics = await perfMonitor.measurePageLoad(
            page,
            'https://konaai-dit.mykonaai.com/dashboard'
        );

        // Assert against thresholds
        perfMonitor.assertPerformance(metrics, {
            maxLoadTime: 3000,  // 3 seconds
            maxFCP: 1800,       // 1.8 seconds
            maxLCP: 2500,       // 2.5 seconds
            maxCLS: 0.1         // 0.1
        });
    });

    test('Project list page loads efficiently', async ({ page }) => {
        const metrics = await perfMonitor.measurePageLoad(
            page,
            'https://konaai-dit.mykonaai.com/projects'
        );

        // Assert resource optimization
        expect(metrics.resourceCount).toBeLessThan(100); // Not too many resources
        expect(metrics.totalResourceSize).toBeLessThan(5 * 1024 * 1024); // < 5MB

        console.log(`Resources loaded: ${metrics.resourceCount}`);
        console.log(`Total size: ${(metrics.totalResourceSize / 1024 / 1024).toFixed(2)} MB`);
    });

    test('Search interaction is responsive', async ({ page }) => {
        await page.goto('https://konaai-dit.mykonaai.com/projects');

        // Measure search interaction time
        const searchDuration = await perfMonitor.measureInteraction(
            page,
            async () => {
                await page.fill('[placeholder="Search"]', 'Test Project');
                await page.waitForTimeout(500); // Wait for debounce
            },
            'Search Projects'
        );

        expect(searchDuration).toBeLessThan(1000); // < 1 second
    });

    test('Form submission is fast', async ({ page }) => {
        await page.goto('https://konaai-dit.mykonaai.com/projects/create');

        const submitDuration = await perfMonitor.measureInteraction(
            page,
            async () => {
                await page.fill('[name="projectName"]', 'Performance Test Project');
                await page.fill('[name="description"]', 'Testing performance');
                await page.click('button[type="submit"]');
                await page.waitForURL('**/projects');
            },
            'Create Project'
        );

        expect(submitDuration).toBeLessThan(2000); // < 2 seconds
    });

    test('Page navigation is smooth', async ({ page }) => {
        await page.goto('https://konaai-dit.mykonaai.com/dashboard');

        const navigationDuration = await perfMonitor.measureInteraction(
            page,
            async () => {
                await page.click('a[href="/projects"]');
                await page.waitForURL('**/projects');
            },
            'Navigate to Projects'
        );

        expect(navigationDuration).toBeLessThan(1500); // < 1.5 seconds
    });

    test('Core Web Vitals meet Google standards', async ({ page }) => {
        await page.goto('https://konaai-dit.mykonaai.com/dashboard');

        const vitals = await perfMonitor.getCoreWebVitals(page);

        // Google's "Good" thresholds
        expect(vitals.lcp).toBeLessThan(2500); // < 2.5s
        expect(vitals.fid).toBeLessThan(100);  // < 100ms
        expect(vitals.cls).toBeLessThan(0.1);  // < 0.1

        console.log('Core Web Vitals:', vitals);
    });
});

test.describe('Performance Regression Tests', () => {
    let perfMonitor: PerformanceMonitor;

    test.beforeEach(() => {
        perfMonitor = new PerformanceMonitor();
    });

    test('Login page performance has not regressed', async ({ page }) => {
        const metrics = await perfMonitor.measurePageLoad(
            page,
            'https://konaai-dit.mykonaai.com/login'
        );

        // These thresholds should be based on baseline measurements
        // Update them when intentional performance improvements are made
        expect(metrics.loadTime).toBeLessThan(3000);
        expect(metrics.firstContentfulPaint).toBeLessThan(1800);
        expect(metrics.resourceCount).toBeLessThan(50);
    });

    test('Dashboard performance has not regressed', async ({ page }) => {
        const metrics = await perfMonitor.measurePageLoad(
            page,
            'https://konaai-dit.mykonaai.com/dashboard'
        );

        expect(metrics.loadTime).toBeLessThan(4000);
        expect(metrics.largestContentfulPaint).toBeLessThan(3000);
    });
});

test.describe('Performance Under Load', () => {
    test('Multiple concurrent page loads', async ({ browser }) => {
        const contexts = await Promise.all(
            Array(5).fill(null).map(() => browser.newContext())
        );

        const pages = await Promise.all(
            contexts.map(context => context.newPage())
        );

        const perfMonitor = new PerformanceMonitor();

        // Load pages concurrently
        const results = await Promise.all(
            pages.map(page =>
                perfMonitor.measurePageLoad(page, 'https://konaai-dit.mykonaai.com/login')
            )
        );

        // All pages should still load within acceptable time
        results.forEach(metrics => {
            expect(metrics.loadTime).toBeLessThan(5000); // Allow extra time under load
        });

        // Cleanup
        await Promise.all(contexts.map(context => context.close()));
    });
});
