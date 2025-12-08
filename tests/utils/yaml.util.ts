import yaml from 'js-yaml';
import fs from 'fs';
import path from 'path';
import { logger } from './logger.util';

export class YamlUtil {
  /**
   * Loads a YAML file from the tests/locators directory
   * @param relativePath Relative path from locators folder (e.g. 'projectManagement/summary.yml')
   */
  public static loadLocatorFile(relativePath: string): any {
    return this.loadYamlFile(path.join('tests', 'locators', relativePath));
  }

  /**
   * Loads a YAML file from any relative path in the project
   * @param relativePath Relative path from root (e.g. 'tests/data/queries.yml')
   */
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
}
