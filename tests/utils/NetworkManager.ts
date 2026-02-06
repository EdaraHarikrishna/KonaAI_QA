
import { Page, Route, Request, APIRequestContext } from '@playwright/test';
import { logger } from './logger.util';

export class NetworkManager {
    private page: Page;
    private capturedRequests: Array<{
        method: string,
        url: string,
        status: number,
        headers: Record<string, string>,
        requestBody: any,
        responseBody: any
    }> = [];

    constructor(page: Page) {
        this.page = page;
    }

    /**
     * Mock an API response
     * @param urlPattern - Glob pattern/Regex for the URL
     * @param responseBody - JSON object to return
     * @param status - HTTP Status Code (default 200)
     */
    async mockResponse(urlPattern: string | RegExp, responseBody: unknown, status: number = 200) {
        logger.info(`🕸️ Mocking Network Request: ${urlPattern} -> ${status}`);

        await this.page.route(urlPattern, async (route) => {
            const json = typeof responseBody === 'function' ? responseBody() : responseBody;
            await route.fulfill({
                status,
                contentType: 'application/json',
                body: JSON.stringify(json)
            });
        });
    }

    /**
     * Simulate a slow network connection (Throttle)
     * @param latency - Delay in ms
     */
    async simulateSlowNetwork(urlPattern: string | RegExp, latency: number = 2000) {
        logger.info(`🕸️ Simulating Slow Network: ${urlPattern} (+${latency}ms)`);

        await this.page.route(urlPattern, async (route) => {
            await new Promise(f => setTimeout(f, latency));
            await route.continue();
        });
    }

    /**
     * Block requests (e.g. Analytics, Ads) to speed up tests
     */
    async blockResources(resourceTypes: string[] = ['image', 'media', 'font']) {
        await this.page.route('**/*', (route) => {
            if (resourceTypes.includes(route.request().resourceType())) {
                return route.abort();
            }
            return route.continue();
        });
    }

    /**
     * Simulate failure 
     */
    async simulateError(urlPattern: string | RegExp, statusCode: number = 500) {
        logger.info(`🕸️ Simulating Server Error: ${urlPattern} -> ${statusCode}`);
        await this.page.route(urlPattern, route => route.fulfill({ status: statusCode }));
    }
    /**
     * Start capturing all API calls
     */
    async startCapturing() {
        this.capturedRequests = [];
        this.page.on('requestfinished', async (request) => {
            try {
                // Filter out non-API requests (static assets)
                const resourceType = request.resourceType();
                if (['image', 'stylesheet', 'font', 'script', 'media', 'other'].includes(resourceType)) {
                    return;
                }

                // Filter out external analytics/trackers if needed
                const url = request.url();
                if (!url.includes(process.env.BASE_URL || 'konaai') && !url.includes('api')) {
                    // return; // Strict mode: only internal APIs
                }

                const response = await request.response();
                if (response) {
                    const status = response.status();

                    // Only capture interesting APIs (e.g., skips 204 No Content if desired, or catches errors)

                    let body = null;
                    let responseBody = null;
                    const headers = request.headers();

                    // Capture Request Body
                    if (request.postData()) {
                        try {
                            body = JSON.parse(request.postData()!);
                        } catch {
                            body = request.postData();
                        }
                    }

                    // Capture Response Body
                    try {
                        responseBody = await response.json();
                    } catch {
                        // Ignore non-JSON responses or empty bodies
                    }

                    this.capturedRequests.push({
                        method: request.method(),
                        url: url,
                        status: status,
                        headers: headers,
                        requestBody: body,
                        responseBody: responseBody
                    });
                }
            } catch (e) {
                // Ignore transient errors (e.g. page closed before response)
            }
        });
    }

    getCapturedRequests() {
        return this.capturedRequests;
    }

    /**
     * Get all unique API endpoints called
     */
    getUniqueEndpoints(): string[] {
        return [...new Set(this.capturedRequests.map(r => {
            const url = new URL(r.url);
            return `${r.method} ${url.pathname}`;
        }))];
    }
}
