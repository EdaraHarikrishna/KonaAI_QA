import { Reporter, FullConfig, Suite, TestCase, TestResult, FullResult } from '@playwright/test/reporter';
import { exec } from 'child_process';
import * as path from 'path';

class AutoApiReporter implements Reporter {
    private newApiFiles: Set<string> = new Set();

    onTestEnd(test: TestCase, result: TestResult) {
        // Check annotations for generated API files
        const genAnnotation = test.annotations.find(a => a.type === 'generated_api_test');
        if (genAnnotation && genAnnotation.description) {
            this.newApiFiles.add(genAnnotation.description);
        }
    }

    async onEnd(result: FullResult) {
        if (this.newApiFiles.size === 0) {
            return;
        }

        console.log(`\n[AutoApi] 🚀 Discovered ${this.newApiFiles.size} new/updated API spec files.`);

        // We captured the files that were updated. Now we trigger them.
        // To prevent infinite loops (if the API test somehow generated more files, unlikely but possible),
        // we should ensure these files are indeed API specs.

        for (const file of this.newApiFiles) {
            // Relativize path for display
            const relPath = path.relative(process.cwd(), file);
            console.log(`[AutoApi] Triggering execution for: ${relPath}`);

            // Execute specifically this file
            // Note: Running in sync might block the reporter, but onEnd is the last step.
            // We use 'npx playwright test' to run them.

            await this.runSpec(file);
        }
    }

    private runSpec(filePath: string): Promise<void> {
        return new Promise((resolve) => {
            // Use 'child_process' to spawn a new Playwright run
            // Force 'headless' and specific reporter to avoid clutter
            const cmd = `npx playwright test "${filePath}" --reporter=list`;

            console.log(`> Executing: ${cmd}`);

            exec(cmd, (error, stdout, stderr) => {
                if (error) {
                    console.error(`[AutoApi] ❌ Execution failed for ${filePath}`);
                    console.error(stderr); // or stdout depending on where PW writes errors
                } else {
                    console.log(`[AutoApi] ✅ Execution passed for ${filePath}`);
                    console.log(stdout); // Optional: print output
                }
                resolve();
            });
        });
    }
}

export default AutoApiReporter;
