import { Page } from '@playwright/test';
import { YamlUtil } from './yaml.util';
import { logger } from './logger.util';

export class LocatorMapper {
    /**
     * Autonomously finds an element on the page based on heuristics and saves it to the YAML file.
     * @param page Playwright Page object
     * @param yamlRelativePath Path to YAML file (e.g. 'tests/locators/loginPage.yml')
     * @param keyPath Key path in YAML (e.g. 'fields.username')
     * @param description Semantic description to aid discovery (e.g. 'Username Input', 'Login Button')
     * @param elementType 'input' | 'button' | 'text' | 'any'
     */
    static async mapElement(
        page: Page,
        yamlRelativePath: string,
        keyPath: string,
        description: string,
        elementType: 'input' | 'button' | 'text' | 'any' = 'any'
    ) {
        logger.info(`🔍 Auto-Discovery: Hunting for ${description} (${keyPath})...`);

        const terms = description.toLowerCase().split(' ').filter(w => w.length > 2);

        // Synonym dictionary to improve matching
        const synonyms: { [key: string]: string[] } = {
            'username': ['email', 'user', 'login', 'id'],
            'password': ['pass', 'pwd', 'secret'],
            'login': ['signin', 'sign-in', 'submit', 'enter'],
            'logout': ['signout', 'sign-out', 'exit']
        };

        const expandedTerms = [...terms];
        terms.forEach(t => {
            if (synonyms[t]) expandedTerms.push(...synonyms[t]);
        });

        const candidates = await page.evaluate((args) => {
            const { terms, type } = args;
            const matches: { xpath: string, score: number }[] = [];
            const add = (xpath: string, score: number) => matches.push({ xpath, score });

            const getAllElements = () => {
                if (type === 'input') return Array.from(document.querySelectorAll('input, textarea, select'));
                if (type === 'button') return Array.from(document.querySelectorAll('button, input[type="submit"], a.btn, div.btn'));
                return Array.from(document.querySelectorAll('*'));
            };

            const elements = getAllElements();

            for (const el of elements) {
                let score = 0;
                const text = (el.textContent || '').toLowerCase();
                const placeholder = el.getAttribute('placeholder')?.toLowerCase() || '';
                const id = el.id.toLowerCase();
                const name = el.getAttribute('name')?.toLowerCase() || '';
                const aria = el.getAttribute('aria-label')?.toLowerCase() || '';
                const dataTest = el.getAttribute('data-testid')?.toLowerCase() || '';
                const typeAttr = el.getAttribute('type')?.toLowerCase() || '';

                terms.forEach(term => {
                    // Exact/Strong matches
                    if (id === term || name === term) score += 20;
                    else if (id.includes(term)) score += 10;
                    else if (name.includes(term)) score += 8;

                    if (dataTest.includes(term)) score += 15;
                    if (placeholder.includes(term)) score += 10;
                    if (aria.includes(term)) score += 5;
                    if (typeAttr === term) score += 5;

                    if (type === 'button' || type === 'any') {
                        if (text.trim() === term) score += 15;
                        else if (text.includes(term)) score += 5;
                    }
                });

                // Penalize hidden elements
                const style = window.getComputedStyle(el);
                if (style.display === 'none' || style.visibility === 'hidden') score -= 100;

                if (score > 5) { // Minimal threshold
                    let xpath = '';
                    if (el.id) xpath = `//${el.tagName.toLowerCase()}[@id='${el.id}']`;
                    else if (el.getAttribute('data-testid')) xpath = `//*[@data-testid='${el.getAttribute('data-testid')}']`;
                    else if (el.getAttribute('name')) xpath = `//${el.tagName.toLowerCase()}[@name='${el.getAttribute('name')}']`;
                    else if (el.getAttribute('placeholder')) xpath = `//${el.tagName.toLowerCase()}[@placeholder='${el.getAttribute('placeholder')}']`;
                    else if (text.trim()) xpath = `//${el.tagName.toLowerCase()}[contains(normalize-space(), '${text.trim().substring(0, 20)}')]`;

                    if (xpath) add(xpath, score);
                }
            }
            return matches;
        }, { terms: expandedTerms, type: elementType });

        // 2. Validate Candidates (Uniqueness)
        candidates.sort((a, b) => b.score - a.score);

        if (candidates.length > 0) {
            const bestCandidate = candidates[0];
            // If significantly better than the rest or just the best one
            logger.info(`✅ Found locator: ${bestCandidate.xpath} (Score: ${bestCandidate.score})`);
            YamlUtil.updateYamlValue(yamlRelativePath, keyPath, bestCandidate.xpath);
            return bestCandidate.xpath;
        }

        logger.warn(`❌ Could not auto-discover locator for: ${description}`);
        return null;
    }

    /**
     * Recursively finds the dot-notation key for a given value in a YAML object
     * Handles null/undefined values for missing locators
     */
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    static findKeyByValue(obj: any, value: string | null, parentKey = ''): string | null {
        for (const key in obj) {
            const fullKey = parentKey ? `${parentKey}.${key}` : key;
            const currentVal = obj[key];

            // Match if both are null/empty
            if ((currentVal === null || currentVal === undefined || currentVal === '') && (!value || value === '')) {
                return fullKey;
            }

            if (typeof currentVal === 'string') {
                if (currentVal === value) return fullKey;
            } else if (typeof currentVal === 'object' && currentVal !== null) {
                const result = this.findKeyByValue(currentVal, value, fullKey);
                if (result) return result;
            }
        }
        return null;
    }
}
