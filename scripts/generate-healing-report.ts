
import fs from 'fs';
import path from 'path';

/**
 * Healed Locator Reporter
 * Reads the 'healedLocators.json' log file and generates a human-readable
 * markdown report of all changes that occurred during the test run.
 */

interface HealingEntry {
    testId: string;
    role: string;
    yamlFile: string;
    yamlPath: string;
    failedLocator: string;
    proposedLocator: string;
    timestamp: string;
}

const LOG_DIR = path.join(process.cwd(), 'tests', 'logs');
const REPORT_FILE = path.join(LOG_DIR, 'HEALING_SUMMARY_REPORT.md');
const HEALED_JSON = path.join(LOG_DIR, 'healedLocators.json');

async function generateReport() {
    console.log('📝 Generating Healing Report...');

    if (!fs.existsSync(HEALED_JSON)) {
        console.log('✅ No self-healing events recorded. JSON file not found.');
        return;
    }

    try {
        const rawData = fs.readFileSync(HEALED_JSON, 'utf8');
        // Handle potential JSON formatting issues (trailing commas, etc.)
        // For now assuming clean JSON array
        const entries: HealingEntry[] = JSON.parse(rawData);

        if (entries.length === 0) {
            console.log('✅ No self-healing events to report.');
            return;
        }

        let markdown = `# 🛡️ Self-Healing Report\n\n`;
        markdown += `**Values adjusted during test execution.**\n`;
        markdown += `Please review and commit these changes to your YAML locator files.\n\n`;
        markdown += `| YAML File | Key Path | Old Value | New Value (Healed) |\n`;
        markdown += `| :--- | :--- | :--- | :--- |\n`;

        const uniqueEntries = new Map<string, HealingEntry>();

        // Deduplicate entries based on YAML path
        entries.forEach(entry => {
            const key = `${entry.yamlFile}-${entry.yamlPath}`;
            uniqueEntries.set(key, entry);
        });

        uniqueEntries.forEach(entry => {
            // Escape pipe characters for markdown table
            const oldVal = entry.failedLocator.replace(/\|/g, '\\|');
            const newVal = entry.proposedLocator.replace(/\|/g, '\\|');
            markdown += `| \`${entry.yamlFile}\` | \`${entry.yamlPath}\` | \`${oldVal}\` | **\`${newVal}\`** |\n`;
        });

        markdown += `\n\n*Generated at ${new Date().toLocaleString()}*\n`;

        fs.writeFileSync(REPORT_FILE, markdown);
        console.log(`✅ Report generated successfully: ${REPORT_FILE}`);

    } catch (error) {
        console.error('❌ Failed to generate report:', error);
    }
}

generateReport();
