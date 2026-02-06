import { Page } from '@playwright/test';

export interface ScannedElement {
    tagName: string;
    role: string | null;
    text: string;
    ariaLabel: string | null;
    placeholder: string | null;
    id: string | null;
    name: string | null;
    dataTestId: string | null;
    rect: DOMRect;
    isVisible: boolean;
}

/**
 * Step 1: DOM Scanner
 * In-browser script to identify functional UI elements.
 */
export class DomScanner {
    static async scan(page: Page): Promise<ScannedElement[]> {
        return await page.evaluate(() => {
            const functionalSelectors = 'button, a, input, select, textarea, [role="button"], [role="link"]';
            const elements = Array.from(document.querySelectorAll(functionalSelectors));

            return elements.map(el => {
                const style = window.getComputedStyle(el);
                const rect = el.getBoundingClientRect();

                return {
                    tagName: el.tagName.toLowerCase(),
                    role: el.getAttribute('role'),
                    text: (el.textContent || (el as HTMLInputElement).value || '').trim().substring(0, 50),
                    ariaLabel: el.getAttribute('aria-label'),
                    placeholder: el.getAttribute('placeholder'),
                    id: el.id,
                    name: el.getAttribute('name'),
                    dataTestId: el.getAttribute('data-testid') || el.getAttribute('data-test-id'),
                    rect: rect,
                    isVisible: style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0
                };
            }).filter(item => item.isVisible);
        });
    }
}
