import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';

/**
 * Utility to load YAML locator files.
 */
export class LocatorLoader {
    /**
     * Loads a YAML file from the src/locators directory.
     * @param modulePath Relative path to the YAML file from src/locators (e.g., 'instance-admin/all-projects.yml')
     * @returns Parsed JSON object containing locators
     */
    static load(modulePath: string): any {
        // Resolve path relative to this file: src/core/locator-loader.ts -> src/locators/
        const fullPath = path.join(__dirname, '../locators', modulePath);

        try {
            const fileContents = fs.readFileSync(fullPath, 'utf8');
            return yaml.load(fileContents);
        } catch (e) {
            console.error(`Error loading locator file: ${fullPath}`, e);
            throw e;
        }
    }
}
