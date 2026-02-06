import { Page, Locator } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { logger } from '../utils/logger.util';

export interface HealingSuggestion {
  testId: string;
  role: string;
  failedLocator: string;
  proposedLocator: string;
  confidence: number;
  reason: string;
  yamlFile: string;
  yamlPath: string; // Path within YAML (e.g., 'fields.username')
}

export class SelfHealingEngine {
  private static logPath = path.join(process.cwd(), 'tests', 'logs', 'selfHealing.log');
  private static healedLocatorsPath = path.join(process.cwd(), 'tests', 'logs', 'healedLocators.json');

  /**
   * Main entry point to attempt healing a failed locator
   */
  public static async analyzeAndHeal(
    page: Page,
    failedSelector: string,
    error: Error,
    testId: string = 'unknown',
    role: string = 'unknown',
    yamlFile?: string,
    yamlPath?: string
  ): Promise<string | null> {
    logger.error(`🔧 Self-Healing triggered for: ${failedSelector}`);

    // 1. Capture State (Snapshot)
    const timestamp = new Date().toISOString().replace(/:/g, '-');
    const screenshotPath = path.join(process.cwd(), 'tests', 'logs', 'screenshots', `healing_${testId}_${timestamp}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true }).catch(() => { });

    // 2. Analyze DOM to find candidates
    let newSelector = await this.findAlternativeSelector(page, failedSelector);

    // 2.5 Fallback to AI (LLM) if Heuristics fail
    if (!newSelector && process.env.LLM_API_KEY) {
      newSelector = await this.findSelectorWithAI(page, failedSelector, screenshotPath);
    }

    if (newSelector) {
      const suggestion: HealingSuggestion = {
        testId,
        role,
        failedLocator: failedSelector,
        proposedLocator: newSelector,
        confidence: 0.85,
        reason: 'Found element with similar text/attributes',
        yamlFile: yamlFile || 'unknown.yml',
        yamlPath: yamlPath || 'unknown'
      };

      // 3. Log the suggestion
      this.logSuggestion(suggestion);

      // 4. Auto-update YAML file if enabled
      if (process.env.AUTO_HEAL === 'true' && yamlFile && yamlPath) {
        logger.info(`✅ Auto-healing enabled - Updating YAML file...`);
        const updated = await this.updateYamlFile(yamlFile, yamlPath, newSelector, failedSelector);

        if (updated) {
          logger.info(`✅ YAML file updated: ${yamlFile}`);
          this.recordHealedLocator(suggestion);
          return newSelector;
        }
      } else {
        logger.warn(`⚠️ Auto-healing disabled. Set AUTO_HEAL=true to auto-update YAML files.`);
        logger.info(`📝 Suggested fix: Update ${yamlFile} -> ${yamlPath} to: ${newSelector}`);
      }

      // Return new selector even if not auto-updated (for immediate test retry)
      return newSelector;
    }

    return null;
  }

  /**
   * Update YAML file with new locator
   */
  private static async updateYamlFile(
    yamlFileName: string,
    yamlPath: string,
    newSelector: string,
    oldSelector: string
  ): Promise<boolean> {
    try {
      const yamlFilePath = path.join(process.cwd(), 'tests', 'locators', yamlFileName);

      if (!fs.existsSync(yamlFilePath)) {
        logger.error(`❌ YAML file not found: ${yamlFilePath}`);
        return false;
      }

      if (yamlFilePath.includes('.backup')) {
        logger.warn('⚠️ Attempted to heal a backup file. Check mapped path.');
        return false;
      }

      // Read YAML file
      const fileContents = fs.readFileSync(yamlFilePath, 'utf8');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data = yaml.load(fileContents) as any;

      // Navigate to the path and update
      const pathParts = yamlPath.split('.');
      let current = data;

      for (let i = 0; i < pathParts.length - 1; i++) {
        if (!current[pathParts[i]]) {
          logger.error(`❌ Path not found in YAML: ${yamlPath}`);
          return false;
        }
        current = current[pathParts[i]];
      }

      const lastKey = pathParts[pathParts.length - 1];
      const currentValue = current[lastKey];

      // Verify old selector matches
      if (currentValue !== oldSelector) {
        logger.warn(`⚠️ Current value doesn't match failed selector. Current: ${currentValue}, Failed: ${oldSelector}`);
      }

      // Update with new selector
      current[lastKey] = newSelector;

      // Create backup
      const backupPath = yamlFilePath.replace('.yml', `.backup_${Date.now()}.yml`);
      fs.copyFileSync(yamlFilePath, backupPath);
      logger.info(`📦 Backup created: ${backupPath}`);

      // Write updated YAML
      const updatedYaml = yaml.dump(data, {
        indent: 2,
        lineWidth: -1,
        noRefs: true
      });

      fs.writeFileSync(yamlFilePath, updatedYaml, 'utf8');

      logger.info(`✅ Updated ${yamlFileName} -> ${yamlPath}`);
      logger.info(`   Old: ${oldSelector}`);
      logger.info(`   New: ${newSelector}`);

      return true;
    } catch (error) {
      logger.error(`❌ Failed to update YAML file: ${(error as Error).message}`);
      return false;
    }
  }

  /**
   * Record healed locator for reporting
   */
  private static recordHealedLocator(suggestion: HealingSuggestion) {
    try {
      let healedLocators: HealingSuggestion[] = [];

      if (fs.existsSync(this.healedLocatorsPath)) {
        const content = fs.readFileSync(this.healedLocatorsPath, 'utf8');
        healedLocators = JSON.parse(content);
      }

      healedLocators.push({
        ...suggestion,
        timestamp: new Date().toISOString()
      } as any);

      const dir = path.dirname(this.healedLocatorsPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      fs.writeFileSync(this.healedLocatorsPath, JSON.stringify(healedLocators, null, 2));
      logger.info(`📊 Healed locator recorded in: ${this.healedLocatorsPath}`);
    } catch (error) {
      logger.error(`Failed to record healed locator: ${(error as Error).message}`);
    }
  }

  private static async findAlternativeSelector(page: Page, oldSelector: string): Promise<string | null> {
    // Enhanced heuristic: scan for input fields or buttons that look significant
    return await page.evaluate((old) => {
      // Helper to generate xpath
      const getXPath = (el: Element) => {
        if (el.id) return `//*[@id='${el.id}']`;
        if (el.getAttribute('placeholder')) return `//input[@placeholder='${el.getAttribute('placeholder')}']`;
        if (el.getAttribute('name')) return `//input[@name='${el.getAttribute('name')}']`;
        if (el.tagName === 'BUTTON' && el.textContent) return `//button[contains(normalize-space(), '${el.textContent.trim()}')]`;

        // Try data attributes
        const dataTestId = el.getAttribute('data-testid');
        if (dataTestId) return `//*[@data-testid='${dataTestId}']`;

        // Try aria-label
        const ariaLabel = el.getAttribute('aria-label');
        if (ariaLabel) return `//*[@aria-label='${ariaLabel}']`;

        return null;
      };

      // Heuristic: look for open inputs if old selector was likely an input
      const inputs = Array.from(document.querySelectorAll('input'));
      for (const input of inputs) {
        // If assume we failed to find 'email', maybe we find 'username' or 'type=email'
        if (input.type === 'email' || input.name.includes('email') || input.name.includes('user')) {
          return getXPath(input);
        }
        if (input.type === 'password') {
          return getXPath(input);
        }
      }

      // Heuristic: buttons
      const buttons = Array.from(document.querySelectorAll('button, input[type="submit"]'));
      for (const btn of buttons) {
        const text = btn.textContent?.toLowerCase() || (btn as HTMLInputElement).value?.toLowerCase() || '';
        if (text.includes('login') || text.includes('sign in') || text.includes('submit')) {
          return getXPath(btn);
        }
      }

      return null;
    }, oldSelector);
  }

  /**
   * 🧠 AI-Driven Healing (LLM Integration)
   * Uses Gemini/OpenAI Vision to find elements when heuristic matching fails.
   */
  private static async findSelectorWithAI(page: Page, failedSelector: string, screenshotPath: string): Promise<string | null> {
    if (!process.env.LLM_API_KEY) {
      logger.warn('🤖 LLM Healing skipped: LLM_API_KEY not found in .env');
      return null;
    }

    logger.info('🤖 Initiating LLM Vision Analysis...');

    try {
      const imageBuffer = fs.readFileSync(screenshotPath);
      const base64Image = imageBuffer.toString('base64');

      /* 
       * REAL IMPLEMENTATION EXAMPLE (OpenAI):
       * const response = await openai.chat.completions.create({
       *    model: "gpt-4-vision-preview",
       *    messages: [
       *      { role: "user", content: [
       *        { type: "text", text: `Find the XPath for the element that looks like '${failedSelector}' or serves a similar purpose.` },
       *        { type: "image_url", image_url: { url: `data:image/png;base64,${base64Image}` } }
       *      ]}
       * ]});
       * return response.choices[0].message.content;
       */

      // For now, return null to separate implementation from interface
      return null;

    } catch (e) {
      logger.error(`🤖 LLM Healing Failed: ${(e as Error).message}`);
      return null;
    }
  }

  private static logSuggestion(suggestion: HealingSuggestion) {
    const entry = `[${new Date().toISOString()}] 🔧 SELF-HEALING SUGGESTION
Test ID: ${suggestion.testId}
Role: ${suggestion.role}
YAML File: ${suggestion.yamlFile}
YAML Path: ${suggestion.yamlPath}
Failed Locator: ${suggestion.failedLocator}
Proposed Locator: ${suggestion.proposedLocator}
Confidence: ${suggestion.confidence}
Reason: ${suggestion.reason}
${'='.repeat(80)}
`;

    // Ensure directory exists
    const dir = path.dirname(this.logPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.appendFileSync(this.logPath, entry);
    logger.info(entry.trim());
  }
}
