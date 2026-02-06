import { ScannedElement } from './domScanner';

export interface LocatorCandidate {
    strategy: 'role' | 'label' | 'testId' | 'text' | 'css' | 'xpath';
    selector: string;
}

/**
 * Step 2: Locator Candidate Generator
 * Generates multiple Playwright-native strategies for each element.
 */
export class LocatorGenerator {
    static generateCandidates(el: ScannedElement): LocatorCandidate[] {
        const candidates: LocatorCandidate[] = [];

        // 1. getByRole (Primary)
        const role = el.role || this.inferRole(el.tagName);
        if (role && el.text) {
            candidates.push({ strategy: 'role', selector: `getByRole('${role}', { name: '${el.text}' })` });
        }

        // 2. getByLabel
        if (el.ariaLabel) {
            candidates.push({ strategy: 'label', selector: `getByLabel('${el.ariaLabel}')` });
        }

        // 3. getByTestId
        if (el.dataTestId) {
            candidates.push({ strategy: 'testId', selector: `getByTestId('${el.dataTestId}')` });
        }

        // 4. getByText
        if (el.text && el.text.length > 2 && el.text.length < 40) {
            candidates.push({ strategy: 'text', selector: `getByText('${el.text}')` });
        }

        // 5. CSS (Standard IDs or Names)
        if (el.id && !/\d{5,}/.test(el.id)) {
            candidates.push({ strategy: 'css', selector: `#${el.id}` });
        }

        // 6. XPath (Fallback)
        if (el.id) {
            candidates.push({ strategy: 'xpath', selector: `//*[@id='${el.id}']` });
        } else if (el.text) {
            candidates.push({ strategy: 'xpath', selector: `//${el.tagName}[contains(text(), '${el.text}')]` });
        }

        return candidates;
    }

    private static inferRole(tagName: string): string | null {
        if (tagName === 'button') return 'button';
        if (tagName === 'a') return 'link';
        if (tagName === 'input' || tagName === 'textarea') return 'textbox';
        return null;
    }
}
