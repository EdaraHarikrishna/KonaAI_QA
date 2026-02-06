
import fs from 'fs';
import path from 'path';

/**
 * Flakiness Dashboard Generator
 * Parses the 'summary.json' report from Playwright and identifies
 * tests that passed but had retries (Flaky).
 */

const REPORT_DIR = path.join(process.cwd(), 'tests', 'reports');
const JSON_SUMMARY = path.join(REPORT_DIR, 'summary.json');
const DASHBOARD_FILE = path.join(REPORT_DIR, 'FLAKINESS_DASHBOARD.md');

interface TestResult {
    title: string;
    status: string;
    retry: number;
    duration: number;
}

interface JsonReport {
    suites: any[];
}

function parseSuites(suites: any[], results: TestResult[]) {
    for (const suite of suites) {
        if (suite.specs) {
            for (const spec of suite.specs) {
                // Check the last result to see final status
                const lastResult = spec.tests[0].results[spec.tests[0].results.length - 1];

                // Count total retries across all results
                const retries = spec.tests[0].results.length - 1;

                if (retries > 0) {
                    results.push({
                        title: spec.title,
                        status: lastResult.status,
                        retry: retries,
                        duration: lastResult.duration
                    });
                }
            }
        }
        if (suite.suites) {
            parseSuites(suite.suites, results);
        }
    }
}

async function generateDashboard() {
    console.log('📊 Generating Flakiness Dashboard...');

    if (!fs.existsSync(JSON_SUMMARY)) {
        console.log('⚠️ No summary.json found. Run tests with json reporter first.');
        return;
    }

    try {
        const rawData = fs.readFileSync(JSON_SUMMARY, 'utf8');
        const report: JsonReport = JSON.parse(rawData);
        const flakyTests: TestResult[] = [];

        parseSuites(report.suites, flakyTests);

        let markdown = `# 📊 Flakiness Dashboard\n\n`;

        if (flakyTests.length === 0) {
            markdown += `### ✅ Stability Score: 100%\n`;
            markdown += `No flaky tests detected in the last run.`;
        } else {
            markdown += `### ⚠️ Stability Alert: ${flakyTests.length} Flaky Tests Detected\n`;
            markdown += `Tests that failed initially but passed on retry.\n\n`;
            markdown += `| Test Name | Retries | Duration (ms) | Status |\n`;
            markdown += `| :--- | :--- | :--- | :--- |\n`;

            flakyTests.forEach(test => {
                markdown += `| ${test.title} | ${test.retry} | ${test.duration} | ${test.status} |\n`;
            });
        }

        fs.writeFileSync(DASHBOARD_FILE, markdown);
        console.log(`✅ Dashboard generated: ${DASHBOARD_FILE}`);

    } catch (error) {
        console.error('❌ Failed to generate dashboard:', error);
    }
}

generateDashboard();
