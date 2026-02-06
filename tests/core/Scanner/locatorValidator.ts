import { Page, expect } from '@playwright/test';
import { LocatorCandidate } from './locatorGenerator';

/**
 * Step 3: Locator Validation Engine
 * Verifies locators at runtime for uniqueness and visibility.
 */
export class LocatorValidator {
    static async validate(page: Page, candidate: LocatorCandidate): Promise<boolean> {
        try {
            // 1. Resolve the locator string into an actual Playwright Locator
            const locator = this.resolveLocator(page, candidate);

            // 2. Performance checks
            const count = await locator.count();
            if (count !== 1) return false;

            const isVisible = await locator.isVisible();
            if (!isVisible) return false;

            return true;
        } catch (e) {
            return false;
        }
    }

    private static resolveLocator(page: Page, candidate: LocatorCandidate) {
        const s = candidate.selector;
        if (s.startsWith('getByRole')) {
            const parts = s.match(/'([^']+)'/g)?.map(p => p.slice(1, -1)) || [];
            return page.getByRole(parts[0] as any, { name: parts[1] });
        }
        if (s.startsWith('getByLabel')) return page.getByLabel(s.match(/'([^']+)'/)?.[1] || '');
        if (s.startsWith('getByTestId')) return page.getByTestId(s.match(/'([^']+)'/)?.[1] || '');
        if (s.startsWith('getByText')) return page.getByText(s.match(/'([^']+)'/)?.[1] || '');
        if (candidate.strategy === 'xpath') return page.locator(`xpath=${candidate.selector}`);
        return page.locator(candidate.selector);
    }
}
