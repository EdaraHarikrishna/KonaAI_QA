import * as fs from 'fs';
import * as path from 'path';

/**
 * Utility to load JSON test data with type safety.
 */
export class DataLoader {
    /**
     * Loads a JSON file from the src/test-data directory.
     * @param relativePath Relative path to the JSON file from src/test-data (e.g., 'screens/all-projects.json')
     * @returns Parsed JSON object cast to type T
     */
    static load<T>(relativePath: string): T {
        const fullPath = path.join(__dirname, '../test-data', relativePath);
        try {
            const fileContents = fs.readFileSync(fullPath, 'utf8');
            return JSON.parse(fileContents) as T;
        } catch (e) {
            console.error(`Error loading test data file: ${fullPath}`, e);
            throw e;
        }
    }
}
