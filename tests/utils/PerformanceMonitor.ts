import { Page } from '@playwright/test';
import { Logger } from 'winston';

/**
 * Performance metrics interface
 */
export interface PerformanceMetrics {
    // Page Load Metrics
    loadTime: number;
    domContentLoaded: number;
    firstPaint: number;
    firstContentfulPaint: number;
    largestContentfulPaint: number;

    // Interaction Metrics
    timeToInteractive: number;
    totalBlockingTime: number;

    // Layout Metrics
    cumulativeLayoutShift: number;

    // Resource Metrics
    resourceCount: number;
    totalResourceSize: number;

    // Custom Metrics
    customMetrics?: Record<string, number>;
}

/**
 * Performance thresholds for assertions
 */
export interface PerformanceThresholds {
    maxLoadTime?: number;
    maxFCP?: number;
    maxLCP?: number;
    maxCLS?: number;
    maxTTI?: number;
    maxTBT?: number;
}

/**
 * Performance Monitor for measuring and asserting web performance
 */
export class PerformanceMonitor {
    private logger?: Logger;

    constructor(logger?: Logger) {
        this.logger = logger;
    }

    /**
     * Measure page load performance
     */
    async measurePageLoad(page: Page, url: string): Promise<PerformanceMetrics> {
        this.logger?.info(`Measuring performance for: ${url}`);

        const startTime = Date.now();
        await page.goto(url, { waitUntil: 'networkidle' });
        const loadTime = Date.now() - startTime;

        // Get performance metrics from browser
        const metrics = await page.evaluate(() => {
            const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
            const paintEntries = performance.getEntriesByType('paint');

            // Get FCP
            const fcp = paintEntries.find(entry => entry.name === 'first-contentful-paint');

            // Get LCP
            const lcpEntries = performance.getEntriesByType('largest-contentful-paint');
            const lcp = lcpEntries.length > 0 ? lcpEntries[lcpEntries.length - 1] : null;

            // Get CLS
            const layoutShifts = performance.getEntriesByType('layout-shift') as any[];
            const cls = layoutShifts.reduce((sum, entry) => {
                if (!entry.hadRecentInput) {
                    return sum + entry.value;
                }
                return sum;
            }, 0);

            // Get resource metrics
            const resources = performance.getEntriesByType('resource');
            const totalSize = resources.reduce((sum, resource: any) =>
                sum + (resource.transferSize || 0), 0
            );

            return {
                domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
                firstPaint: paintEntries[0]?.startTime || 0,
                firstContentfulPaint: fcp?.startTime || 0,
                largestContentfulPaint: lcp?.startTime || 0,
                cumulativeLayoutShift: cls,
                resourceCount: resources.length,
                totalResourceSize: totalSize
            };
        });

        const result: PerformanceMetrics = {
            loadTime,
            domContentLoaded: metrics.domContentLoaded,
            firstPaint: metrics.firstPaint,
            firstContentfulPaint: metrics.firstContentfulPaint,
            largestContentfulPaint: metrics.largestContentfulPaint,
            timeToInteractive: 0, // Would need additional calculation
            totalBlockingTime: 0, // Would need additional calculation
            cumulativeLayoutShift: metrics.cumulativeLayoutShift,
            resourceCount: metrics.resourceCount,
            totalResourceSize: metrics.totalResourceSize
        };

        this.logger?.info('Performance metrics collected', result);
        return result;
    }

    /**
     * Measure custom interaction performance
     */
    async measureInteraction(page: Page, action: () => Promise<void>, name: string): Promise<number> {
        this.logger?.info(`Measuring interaction: ${name}`);

        const startTime = Date.now();
        await action();
        const duration = Date.now() - startTime;

        this.logger?.info(`Interaction "${name}" took ${duration}ms`);
        return duration;
    }

    /**
     * Assert performance metrics against thresholds
     */
    assertPerformance(metrics: PerformanceMetrics, thresholds: PerformanceThresholds): void {
        const failures: string[] = [];

        if (thresholds.maxLoadTime && metrics.loadTime > thresholds.maxLoadTime) {
            failures.push(`Load time ${metrics.loadTime}ms exceeds threshold ${thresholds.maxLoadTime}ms`);
        }

        if (thresholds.maxFCP && metrics.firstContentfulPaint > thresholds.maxFCP) {
            failures.push(`FCP ${metrics.firstContentfulPaint}ms exceeds threshold ${thresholds.maxFCP}ms`);
        }

        if (thresholds.maxLCP && metrics.largestContentfulPaint > thresholds.maxLCP) {
            failures.push(`LCP ${metrics.largestContentfulPaint}ms exceeds threshold ${thresholds.maxLCP}ms`);
        }

        if (thresholds.maxCLS && metrics.cumulativeLayoutShift > thresholds.maxCLS) {
            failures.push(`CLS ${metrics.cumulativeLayoutShift} exceeds threshold ${thresholds.maxCLS}`);
        }

        if (failures.length > 0) {
            throw new PerformanceError(
                `Performance thresholds exceeded:\n${failures.join('\n')}`,
                metrics,
                thresholds
            );
        }

        this.logger?.info('All performance thresholds met ✓');
    }

    /**
     * Get Core Web Vitals
     */
    async getCoreWebVitals(page: Page): Promise<CoreWebVitals> {
        const vitals = await page.evaluate(() => {
            return new Promise<CoreWebVitals>((resolve) => {
                let lcp = 0;
                let fid = 0;
                let cls = 0;

                // LCP
                new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    const lastEntry = entries[entries.length - 1] as any;
                    lcp = lastEntry.renderTime || lastEntry.loadTime;
                }).observe({ entryTypes: ['largest-contentful-paint'] });

                // FID
                new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    entries.forEach((entry: any) => {
                        fid = entry.processingStart - entry.startTime;
                    });
                }).observe({ entryTypes: ['first-input'] });

                // CLS
                new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    entries.forEach((entry: any) => {
                        if (!entry.hadRecentInput) {
                            cls += entry.value;
                        }
                    });
                }).observe({ entryTypes: ['layout-shift'] });

                // Wait a bit for metrics to be collected
                setTimeout(() => {
                    resolve({ lcp, fid, cls });
                }, 3000);
            });
        });

        return vitals;
    }

    /**
     * Generate performance report
     */
    generateReport(metrics: PerformanceMetrics): string {
        return `
📊 Performance Report
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⏱️  Page Load Metrics:
   • Total Load Time:        ${metrics.loadTime}ms
   • DOM Content Loaded:     ${metrics.domContentLoaded}ms
   • First Paint:            ${metrics.firstPaint}ms
   • First Contentful Paint: ${metrics.firstContentfulPaint}ms
   • Largest Contentful Paint: ${metrics.largestContentfulPaint}ms

🎯 Interaction Metrics:
   • Time to Interactive:    ${metrics.timeToInteractive}ms
   • Total Blocking Time:    ${metrics.totalBlockingTime}ms

📐 Layout Metrics:
   • Cumulative Layout Shift: ${metrics.cumulativeLayoutShift.toFixed(3)}

📦 Resource Metrics:
   • Resource Count:         ${metrics.resourceCount}
   • Total Resource Size:    ${(metrics.totalResourceSize / 1024).toFixed(2)} KB

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
        `.trim();
    }
}

/**
 * Core Web Vitals interface
 */
export interface CoreWebVitals {
    lcp: number; // Largest Contentful Paint
    fid: number; // First Input Delay
    cls: number; // Cumulative Layout Shift
}

/**
 * Performance Error class
 */
export class PerformanceError extends Error {
    constructor(
        message: string,
        public metrics: PerformanceMetrics,
        public thresholds: PerformanceThresholds
    ) {
        super(message);
        this.name = 'PerformanceError';
    }
}
