import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';

export interface ValidatedLocator {
    key: string;
    strategy: string;
    selector: string;
}

/**
 * Step 6: YAML Locator Store
 * Persists validated locators to screen-specific YAML files.
 */
export class YamlWriter {
    static write(screenName: string, locators: ValidatedLocator[]) {
        const dir = path.join(process.cwd(), 'tests', 'generated', 'locators');
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

        const filePath = path.join(dir, `${screenName}.locators.yml`);
        const data = locators.reduce((acc, loc) => {
            acc[loc.key] = {
                strategy: loc.strategy,
                selector: loc.selector
            };
            return acc;
        }, {} as any);

        fs.writeFileSync(filePath, yaml.dump(data), 'utf8');
        console.log(`✅ Saved locators to: ${filePath}`);
    }
}
