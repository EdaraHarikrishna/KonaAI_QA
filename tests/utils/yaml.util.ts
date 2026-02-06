import yaml from 'js-yaml';
import fs from 'fs';
import path from 'path';
import { logger } from './logger.util';

export class YamlUtil {
  /**
   * Loads a YAML file from the tests/locators directory
   * @param relativePath Relative path from locators folder (e.g. 'projectManagement/summary.yml')
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public static loadLocatorFile(relativePath: string): any {
    return this.loadYamlFile(path.join('tests', 'locators', relativePath));
  }

  /**
   * Loads a YAML file from any relative path in the project
   * @param relativePath Relative path from root (e.g. 'tests/data/queries.yml')
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public static loadYamlFile(relativePath: string): any {
    try {
      const filePath = path.join(process.cwd(), relativePath);
      const fileContents = fs.readFileSync(filePath, 'utf8');
      const data = yaml.load(fileContents);
      return data;
    } catch (e) {
      logger.error(`Failed to load YAML file: ${relativePath}. Error: ${e}`);
      throw e;
    }
  }
  /**
   * Updates a value in a YAML file at the specified dot-notation path
   * @param relativePath Relative path from root
   * @param keyPath Dot-notation path (e.g. 'fields.username')
   * @param newValue The new value to write
   */
  public static updateYamlValue(relativePath: string, keyPath: string, newValue: string): boolean {
    try {
      const filePath = path.join(process.cwd(), relativePath);
      if (!fs.existsSync(filePath)) {
        logger.error(`YAML file not found: ${filePath}`);
        return false;
      }

      const fileContents = fs.readFileSync(filePath, 'utf8');
      const data = yaml.load(fileContents) as any;

      const pathParts = keyPath.split('.');
      let current = data;

      // Traverse to parent of target key
      for (let i = 0; i < pathParts.length - 1; i++) {
        if (!current[pathParts[i]]) current[pathParts[i]] = {}; // Create if missing
        current = current[pathParts[i]];
      }

      // Update value
      current[pathParts[pathParts.length - 1]] = newValue;

      // Dump and Write
      const updatedYaml = yaml.dump(data, { indent: 2, lineWidth: -1, noRefs: true });
      fs.writeFileSync(filePath, updatedYaml, 'utf8');

      logger.info(`Updated YAML ${relativePath}: ${keyPath} = ${newValue}`);
      return true;
    } catch (e) {
      logger.error(`Failed to update YAML file: ${relativePath}. Error: ${(e as Error).message}`);
      return false;
    }
  }
}
