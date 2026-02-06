import * as fs from 'fs';
import * as path from 'path';

export class ApiTestGenerator {
    private capturedRequests: any[];
    private uiSpecPath: string;

    // Output paths
    private apiSpecPath: string;
    private logFilePath: string;

    constructor(capturedRequests: any[], uiSpecPath: string) {
        this.capturedRequests = capturedRequests;
        this.uiSpecPath = uiSpecPath;

        // Determine file paths based on UI spec location
        const dir = path.dirname(uiSpecPath);
        const baseName = path.basename(uiSpecPath, '.spec.ts');

        // 4. API spec file path must be derived from the UI spec file path.
        // tests/specs/authentication/loginFunctionality.api.spec.ts
        this.apiSpecPath = path.join(dir, `${baseName}.api.spec.ts`);

        // 5. Log file must also be generated for the same UI spec execution.
        // tests/specs/authentication/loginFunctionality.api.log
        this.logFilePath = path.join(dir, `${baseName}.api.log`);
    }

    public async generate() {
        if (!this.capturedRequests || this.capturedRequests.length === 0) {
            console.log(`[AutoApi] No API requests captured for ${path.basename(this.uiSpecPath)}`);
            return;
        }

        console.log(`[AutoApi] Processing ${this.capturedRequests.length} requests...`);

        // A. Generate Log File first (Requirement 6 & 14)
        this.generateLogFile();

        // B. Generate API Spec File
        return this.generateSpecFile();
    }

    private generateLogFile() {
        // 6. The log file must contain all captured endpoints, request/response details
        let logContent = `API Execution Log for: ${path.basename(this.uiSpecPath)}\n`;
        logContent += `Timestamp: ${new Date().toISOString()}\n`;
        logContent += `Total Requests: ${this.capturedRequests.length}\n`;
        logContent += `=================================================\n\n`;

        this.capturedRequests.forEach((req, index) => {
            logContent += `Request #${index + 1}: ${req.method} ${req.url}\n`;
            logContent += `Status: ${req.status}\n`;
            logContent += `Request Headers: ${JSON.stringify(req.headers, null, 2)}\n`;
            if (req.requestBody) {
                logContent += `Request Body: ${JSON.stringify(req.requestBody, null, 2)}\n`;
            }
            logContent += `Response Info: ${req.status} ${req.statusText || ''}\n`;
            // Log response body if small enough/exists
            if (req.responseBody) {
                const bodyStr = JSON.stringify(req.responseBody, null, 2);
                if (bodyStr.length < 5000) {
                    logContent += `Response Body: ${bodyStr}\n`;
                } else {
                    logContent += `Response Body: [Too Large]\n`;
                }
            }
            logContent += `-------------------------------------------------\n\n`;
        });

        fs.writeFileSync(this.logFilePath, logContent);
        console.log(`[AutoApi] ✅ Log file created: ${this.logFilePath}`);
    }

    private generateSpecFile() {
        // 17. The solution must avoid duplicate endpoint test generation
        // Deduplicate requests based on Method + URL
        const uniqueRequests = new Map<string, any>();
        this.capturedRequests.forEach(req => {
            // Normalize URL to avoid duplicates with query params if desired, 
            // but normally query params make it a different test case.
            // Requirement says "unique API endpoint". Let's use Method + Path for grouping,
            // or Method + Full URL. Let's stick to full URL for specific test scenarios.
            const key = `${req.method} ${req.url}`;

            // Prefer successful responses (2xx) if we have multiple for the same URL
            if (!uniqueRequests.has(key) || (uniqueRequests.get(key).status >= 400 && req.status < 400)) {
                uniqueRequests.set(key, req);
            }
        });

        // 10. If the API spec file already exists: DO NOT recreate, only append.
        let existingContent = '';
        if (fs.existsSync(this.apiSpecPath)) {
            existingContent = fs.readFileSync(this.apiSpecPath, 'utf8');
        } else {
            // Initial Template
            existingContent = `import { test, expect } from '@playwright/test';\n\n` +
                `test.describe('Generated API Tests for ${path.basename(this.uiSpecPath, '.spec.ts')}', () => {\n\n`;
        }

        let newTests = '';
        let addedCount = 0;

        for (const [key, req] of uniqueRequests.entries()) {
            const description = `${req.method} ${new URL(req.url).pathname}`;

            // Check existence
            // We use the full URL in the test name to avoid collisions
            const testName = `${req.method} ${req.url}`;

            // If existing file already contains this test name, skip
            if (existingContent.includes(`test('${testName}'`) || existingContent.includes(`test("${testName}"`)) {
                continue;
            }

            newTests += this.createTestCase(req, testName);
            addedCount++;
        }

        if (addedCount > 0) {
            // Append logic
            if (fs.existsSync(this.apiSpecPath)) {
                const lines = existingContent.trim().replace(/}\);\s*$/, '').split('\n'); // Remove last });
                existingContent = lines.join('\n') + '\n\n';
                const finalContent = existingContent + newTests + '\n});\n';
                fs.writeFileSync(this.apiSpecPath, finalContent);
            } else {
                const finalContent = existingContent + newTests + '});\n';
                fs.writeFileSync(this.apiSpecPath, finalContent);
            }
            console.log(`[AutoApi] ✅ API Spec file generated/updated: ${this.apiSpecPath} (+${addedCount} tests)`);
            return this.apiSpecPath;
        } else {
            console.log(`[AutoApi] No new unique endpoints to add to ${path.basename(this.apiSpecPath)}`);
            // Return path anyway so we can still trigger it
            return fs.existsSync(this.apiSpecPath) ? this.apiSpecPath : undefined;
        }
    }

    private createTestCase(req: any, testName: string): string {
        // 18. Authorization headers must be reused.
        // We capture headers in NetworkManager, so we just replay them.
        const headers = { ...req.headers };
        // Clean unsafe headers
        ['content-length', 'host', 'connection', 'date', 'transfer-encoding'].forEach(h => delete headers[h]);

        // Note: 'cookie' header is preserved, effectively handling session auth.
        // 'authorization' header is preserved (Bearer tokens).

        const bodyStr = req.requestBody ? `, data: ${JSON.stringify(req.requestBody, null, 4)}` : '';
        const headersStr = Object.keys(headers).length > 0 ? `, headers: ${JSON.stringify(headers, null, 4)}` : '';

        // 13. Validate status, content-type, json parsing
        let assertions = `    expect(response.status()).toBe(${req.status});\n`;

        // Content-Type check (soft check, only if it existed in original response)
        // We can't know for sure what it *should* be without spec, but we can check if it returns what we saw.
        // For robustness, usually we check if it is JSON.

        assertions += `    // Validate content-type if present\n`;
        assertions += `    const contentType = response.headers()['content-type'];\n`;
        assertions += `    if (contentType) {\n`;
        assertions += `        expect(contentType).toContain('application/json');\n`;
        assertions += `    }\n`;

        if (req.responseBody) {
            assertions += `    // Validate JSON parsing\n`;
            assertions += `    const json = await response.json();\n`;
            assertions += `    expect(json).toBeDefined();\n`;
        }

        return `  test('${testName}', async ({ request }) => {\n` +
            `    const response = await request.fetch('${req.url}', {\n` +
            `      method: '${req.method}'${headersStr}${bodyStr}\n` +
            `    });\n\n` +
            `${assertions}` +
            `  });\n\n`;
    }
}
