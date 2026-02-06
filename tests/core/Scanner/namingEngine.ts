import { ScannedElement } from './domScanner';

/**
 * Step 5: AI-Based Locator Naming
 * Generates unique, readable dot-notation keys for elements.
 */
export class NamingEngine {
    static generateKey(screen: string, el: ScannedElement): string {
        const rawName = el.ariaLabel || el.text || el.placeholder || el.name || el.id || 'element';

        // Clean and camelCase the name
        const cleanName = rawName
            .replace(/[^a-zA-Z0-9\s]/g, '')
            .split(' ')
            .map((word, index) =>
                index === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            )
            .join('')
            .substring(0, 30);

        const suffix = this.getSuffix(el);
        return `${screen}.${cleanName}.${suffix}`;
    }

    private static getSuffix(el: ScannedElement): string {
        if (el.tagName === 'button' || el.role === 'button') return 'button';
        if (el.tagName === 'input') {
            if (el.id?.toLowerCase().includes('email')) return 'emailField';
            if (el.id?.toLowerCase().includes('pass')) return 'passwordField';
            return 'input';
        }
        if (el.tagName === 'a') return 'link';
        if (el.tagName === 'select') return 'dropdown';
        return 'item';
    }
}
