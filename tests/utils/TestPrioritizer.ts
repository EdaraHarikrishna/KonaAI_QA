import { TestInfo } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Smart Test Prioritization System
 * Prioritizes tests based on:
 * - Recent failures
 * - Changed files
 * - Critical tags
 * - Flakiness score
 * - Execution time
 */
export class TestPrioritizer {
    private historyFile: string;
    private testHistory: TestHistory;

    constructor(historyPath: string = './test-results/test-history.json') {
        this.historyFile = historyPath;
        this.testHistory = this.loadHistory();
    }

    /**
     * Calculate priority score for a test
     */
    calculateScore(testInfo: TestInfo): number {
        let score = 0;
        const testId = this.getTestId(testInfo);
        const history = this.testHistory[testId];

        // Recently failed tests (highest priority)
        if (history?.lastStatus === 'failed') {
            score += 100;
        }

        // Tests that failed in last 3 runs
        if (history?.recentFailures && history.recentFailures >= 2) {
            score += 50;
        }

        // Critical path tests
        if (this.hasCriticalTag(testInfo)) {
            score += 30;
        }

        // Smoke tests
        if (this.hasSmokeTag(testInfo)) {
            score += 25;
        }

        // Flaky tests (run early to catch issues)
        if (history?.flakinessScore && history.flakinessScore > 0.3) {
            score += 20;
        }

        // Recently modified tests
        if (history?.lastModified) {
            const daysSinceModified = this.getDaysSince(history.lastModified);
            if (daysSinceModified < 7) {
                score += 15;
            }
        }

        // Fast tests (prefer running quick tests first)
        if (history?.avgDuration && history.avgDuration < 5000) {
            score += 10;
        }

        // Tests that haven't run recently
        if (history?.lastRun) {
            const daysSinceRun = this.getDaysSince(history.lastRun);
            if (daysSinceRun > 7) {
                score += 5;
            }
        }

        return score;
    }

    /**
     * Record test result
     */
    recordResult(testInfo: TestInfo, status: 'passed' | 'failed' | 'skipped', duration: number): void {
        const testId = this.getTestId(testInfo);
        const existing = this.testHistory[testId] || this.createEmptyHistory();

        // Update status
        existing.lastStatus = status;
        existing.lastRun = new Date().toISOString();
        existing.totalRuns += 1;

        // Update failure tracking
        if (status === 'failed') {
            existing.totalFailures += 1;
            existing.recentFailures = (existing.recentFailures || 0) + 1;
        } else {
            existing.recentFailures = 0;
        }

        // Update duration
        if (!existing.avgDuration) {
            existing.avgDuration = duration;
        } else {
            existing.avgDuration = (existing.avgDuration + duration) / 2;
        }

        // Calculate flakiness score
        existing.flakinessScore = existing.totalFailures / existing.totalRuns;

        // Update history
        this.testHistory[testId] = existing;
        this.saveHistory();
    }

    /**
     * Get recommended test order
     */
    getRecommendedOrder(tests: TestInfo[]): TestInfo[] {
        const scored = tests.map(test => ({
            test,
            score: this.calculateScore(test)
        }));

        return scored
            .sort((a, b) => b.score - a.score)
            .map(item => item.test);
    }

    /**
     * Get tests by priority level
     */
    getTestsByPriority(tests: TestInfo[]): PrioritizedTests {
        const critical: TestInfo[] = [];
        const high: TestInfo[] = [];
        const medium: TestInfo[] = [];
        const low: TestInfo[] = [];

        tests.forEach(test => {
            const score = this.calculateScore(test);

            if (score >= 100) {
                critical.push(test);
            } else if (score >= 50) {
                high.push(test);
            } else if (score >= 20) {
                medium.push(test);
            } else {
                low.push(test);
            }
        });

        return { critical, high, medium, low };
    }

    /**
     * Get flaky tests
     */
    getFlakyTests(threshold: number = 0.3): string[] {
        return Object.entries(this.testHistory)
            .filter(([_, history]) =>
                history.flakinessScore && history.flakinessScore > threshold
            )
            .map(([testId]) => testId);
    }

    /**
     * Get slow tests
     */
    getSlowTests(thresholdMs: number = 30000): string[] {
        return Object.entries(this.testHistory)
            .filter(([_, history]) =>
                history.avgDuration && history.avgDuration > thresholdMs
            )
            .map(([testId]) => testId);
    }

    /**
     * Generate priority report
     */
    generateReport(): string {
        const flakyTests = this.getFlakyTests();
        const slowTests = this.getSlowTests();
        const totalTests = Object.keys(this.testHistory).length;

        return `
📊 Test Prioritization Report
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📈 Overall Statistics:
   • Total Tests Tracked: ${totalTests}
   • Flaky Tests (>30%): ${flakyTests.length}
   • Slow Tests (>30s): ${slowTests.length}

⚠️  Flaky Tests:
${flakyTests.length > 0 ? flakyTests.map(t => `   • ${t}`).join('\n') : '   None'}

🐌 Slow Tests:
${slowTests.length > 0 ? slowTests.map(t => `   • ${t}`).join('\n') : '   None'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
        `.trim();
    }

    /**
     * Private helper methods
     */
    private getTestId(testInfo: TestInfo): string {
        return `${testInfo.file}::${testInfo.title}`;
    }

    private hasCriticalTag(testInfo: TestInfo): boolean {
        return testInfo.tags?.includes('@critical') || false;
    }

    private hasSmokeTag(testInfo: TestInfo): boolean {
        return testInfo.tags?.includes('@smoke') || false;
    }

    private getDaysSince(dateString: string): number {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    private createEmptyHistory(): TestHistoryRecord {
        return {
            lastStatus: 'passed',
            lastRun: new Date().toISOString(),
            totalRuns: 0,
            totalFailures: 0,
            recentFailures: 0,
            flakinessScore: 0,
            avgDuration: 0
        };
    }

    private loadHistory(): TestHistory {
        try {
            if (fs.existsSync(this.historyFile)) {
                const data = fs.readFileSync(this.historyFile, 'utf-8');
                return JSON.parse(data);
            }
        } catch (error) {
            console.warn('Failed to load test history:', error);
        }
        return {};
    }

    private saveHistory(): void {
        try {
            const dir = path.dirname(this.historyFile);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            fs.writeFileSync(this.historyFile, JSON.stringify(this.testHistory, null, 2));
        } catch (error) {
            console.warn('Failed to save test history:', error);
        }
    }
}

/**
 * Interfaces
 */
interface TestHistory {
    [testId: string]: TestHistoryRecord;
}

interface TestHistoryRecord {
    lastStatus: 'passed' | 'failed' | 'skipped';
    lastRun: string;
    lastModified?: string;
    totalRuns: number;
    totalFailures: number;
    recentFailures: number;
    flakinessScore: number;
    avgDuration: number;
}

interface PrioritizedTests {
    critical: TestInfo[];
    high: TestInfo[];
    medium: TestInfo[];
    low: TestInfo[];
}

/**
 * Example usage in playwright.config.ts:
 * 
 * import { TestPrioritizer } from './tests/utils/TestPrioritizer';
 * 
 * const prioritizer = new TestPrioritizer();
 * 
 * export default defineConfig({
 *   reporter: [
 *     ['list'],
 *     ['./custom-reporter.ts', { prioritizer }]
 *   ]
 * });
 */
