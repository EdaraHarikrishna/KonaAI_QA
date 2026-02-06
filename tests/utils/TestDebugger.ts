import { Page, Locator } from '@playwright/test';
import { Logger } from 'winston';

/**
 * Interactive Test Debugger
 * Provides debugging utilities for Playwright tests
 */
export class TestDebugger {
    private logger?: Logger;

    constructor(logger?: Logger) {
        this.logger = logger;
    }

    /**
     * Pause test execution with a message
     */
    async pause(page: Page, message: string = 'Test paused'): Promise<void> {
        console.log(`\n🔍 PAUSED: ${message}`);
        console.log('━'.repeat(60));
        console.log('Commands:');
        console.log('  • Press "Resume" in Playwright Inspector to continue');
        console.log('  • Use browser DevTools to inspect page state');
        console.log('  • Check console for element details');
        console.log('━'.repeat(60));

        this.logger?.info(`Test paused: ${message}`);
        await page.pause();
    }

    /**
     * Inspect element properties
     */
    async inspect(page: Page, selector: string): Promise<ElementInfo> {
        const element = page.locator(selector);

        const info = await element.evaluate((el: Element) => {
            const computed = window.getComputedStyle(el);

            return {
                tagName: el.tagName,
                text: el.textContent?.trim() || '',
                html: el.innerHTML,
                attributes: Array.from(el.attributes).reduce((acc, attr) => {
                    acc[attr.name] = attr.value;
                    return acc;
                }, {} as Record<string, string>),
                styles: {
                    display: computed.display,
                    visibility: computed.visibility,
                    opacity: computed.opacity,
                    position: computed.position,
                    zIndex: computed.zIndex,
                    width: computed.width,
                    height: computed.height
                },
                boundingBox: el.getBoundingClientRect(),
                isVisible: el.checkVisibility ? el.checkVisibility() : true
            };
        });

        console.log('\n📋 Element Inspector');
        console.log('━'.repeat(60));
        console.log(`Selector: ${selector}`);
        console.log(`Tag: <${info.tagName.toLowerCase()}>`);
        console.log(`Text: "${info.text}"`);
        console.log(`Visible: ${info.isVisible}`);
        console.log('\nAttributes:');
        console.table(info.attributes);
        console.log('\nStyles:');
        console.table(info.styles);
        console.log('━'.repeat(60));

        return info;
    }

    /**
     * Take screenshot with annotation
     */
    async screenshot(page: Page, name: string, annotation?: string): Promise<void> {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `debug-${name}-${timestamp}.png`;

        await page.screenshot({
            path: `test-results/screenshots/${filename}`,
            fullPage: true
        });

        console.log(`📸 Screenshot saved: ${filename}`);
        if (annotation) {
            console.log(`   Note: ${annotation}`);
        }

        this.logger?.info(`Screenshot taken: ${filename}`, { annotation });
    }

    /**
     * Log page state
     */
    async logPageState(page: Page): Promise<PageState> {
        const state = await page.evaluate(() => ({
            url: window.location.href,
            title: document.title,
            readyState: document.readyState,
            cookies: document.cookie,
            localStorage: { ...localStorage },
            sessionStorage: { ...sessionStorage },
            viewport: {
                width: window.innerWidth,
                height: window.innerHeight
            },
            scrollPosition: {
                x: window.scrollX,
                y: window.scrollY
            }
        }));

        console.log('\n🌐 Page State');
        console.log('━'.repeat(60));
        console.log(`URL: ${state.url}`);
        console.log(`Title: ${state.title}`);
        console.log(`Ready State: ${state.readyState}`);
        console.log(`Viewport: ${state.viewport.width}x${state.viewport.height}`);
        console.log(`Scroll: (${state.scrollPosition.x}, ${state.scrollPosition.y})`);
        console.log('━'.repeat(60));

        return state;
    }

    /**
     * Wait and watch for element changes
     */
    async watch(
        page: Page,
        selector: string,
        durationMs: number = 5000
    ): Promise<void> {
        console.log(`\n👁️  Watching element: ${selector} for ${durationMs}ms`);

        await page.evaluate(({ sel, duration }: { sel: string; duration: number }) => {
            const element = document.querySelector(sel);
            if (!element) {
                console.warn(`Element not found: ${sel}`);
                return;
            }

            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    console.log('🔄 Element changed:', {
                        type: mutation.type,
                        target: mutation.target,
                        oldValue: mutation.oldValue
                    });
                });
            });

            observer.observe(element, {
                attributes: true,
                childList: true,
                subtree: true,
                characterData: true,
                attributeOldValue: true,
                characterDataOldValue: true
            });

            setTimeout(() => observer.disconnect(), duration);
        }, { sel: selector, duration: durationMs });

        await page.waitForTimeout(durationMs);
    }

    /**
     * Highlight element on page
     */
    async highlight(page: Page, selector: string, durationMs: number = 3000): Promise<void> {
        await page.evaluate(({ sel, duration }: { sel: string; duration: number }) => {
            const element = document.querySelector(sel);
            if (!element) return;

            const originalOutline = (element as HTMLElement).style.outline;
            const originalBackground = (element as HTMLElement).style.backgroundColor;

            (element as HTMLElement).style.outline = '3px solid red';
            (element as HTMLElement).style.backgroundColor = 'rgba(255, 0, 0, 0.1)';

            setTimeout(() => {
                (element as HTMLElement).style.outline = originalOutline;
                (element as HTMLElement).style.backgroundColor = originalBackground;
            }, duration);
        }, { sel: selector, duration: durationMs });

        console.log(`✨ Highlighted element: ${selector} for ${durationMs}ms`);
    }

    /**
     * Get all console messages
     */
    async captureConsole(page: Page, callback: (msg: string) => void): Promise<void> {
        page.on('console', msg => {
            const text = `[${msg.type()}] ${msg.text()}`;
            console.log(`📝 Console: ${text}`);
            callback(text);
        });
    }

    /**
     * Get network activity
     */
    async captureNetwork(page: Page, callback: (request: NetworkRequest) => void): Promise<void> {
        page.on('request', request => {
            const info: NetworkRequest = {
                method: request.method(),
                url: request.url(),
                headers: request.headers(),
                timestamp: new Date().toISOString()
            };

            console.log(`🌐 Request: ${info.method} ${info.url}`);
            callback(info);
        });

        page.on('response', response => {
            console.log(`📥 Response: ${response.status()} ${response.url()}`);
        });
    }

    /**
     * Measure element performance
     */
    async measureElement(page: Page, selector: string): Promise<ElementPerformance> {
        const startTime = Date.now();
        const element = page.locator(selector);

        const isVisible = await element.isVisible();
        const visibleTime = Date.now() - startTime;

        const clickStart = Date.now();
        if (isVisible) {
            await element.click();
        }
        const clickTime = Date.now() - clickStart;

        const perf: ElementPerformance = {
            selector,
            visibilityCheckTime: visibleTime,
            clickTime: isVisible ? clickTime : 0,
            isVisible
        };

        console.log('\n⚡ Element Performance');
        console.log('━'.repeat(60));
        console.table(perf);
        console.log('━'.repeat(60));

        return perf;
    }
}

/**
 * Interfaces
 */
export interface ElementInfo {
    tagName: string;
    text: string;
    html: string;
    attributes: Record<string, string>;
    styles: Record<string, string>;
    boundingBox: DOMRect;
    isVisible: boolean;
}

export interface PageState {
    url: string;
    title: string;
    readyState: string;
    cookies: string;
    localStorage: Record<string, string>;
    sessionStorage: Record<string, string>;
    viewport: { width: number; height: number };
    scrollPosition: { x: number; y: number };
}

export interface NetworkRequest {
    method: string;
    url: string;
    headers: Record<string, string>;
    timestamp: string;
}

export interface ElementPerformance {
    selector: string;
    visibilityCheckTime: number;
    clickTime: number;
    isVisible: boolean;
}

/**
 * Example usage:
 * 
 * test('Debug login flow', async ({ page }) => {
 *   const debugger = new TestDebugger();
 *   
 *   await page.goto('/login');
 *   await debugger.pause(page, 'Before entering credentials');
 *   
 *   await debugger.inspect(page, '[name="email"]');
 *   await debugger.highlight(page, '[name="email"]');
 *   
 *   await page.fill('[name="email"]', 'test@konaai.com');
 *   await debugger.screenshot(page, 'after-email-fill');
 * });
 */
