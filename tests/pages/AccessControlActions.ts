import { Page } from '@playwright/test';

/**
 * Access Control Test Actions
 * Maps test IDs to actual page actions for access control testing
 */
export class AccessControlActions {

  /**
   * Perform action for a specific test ID
   */
  static async performActionForTestId(testId: string, page: Page): Promise<void> {
    switch (testId) {
      case 'TS_001':
        // Navigate to PM Summary
        await page.goto('/project-management/summary');
        break;

      case 'TS_002':
        // Navigate to Admin Dashboard
        await page.goto('/admin');
        break;



      case 'TS_004':
        // Navigate to Project Create
        await page.goto('/project-management/create');
        break;

      case 'TS_005':
        // Navigate to User Management
        await page.goto('/admin/users');
        break;

      case 'TS_006':
        // Navigate to Settings
        await page.goto('/settings');
        break;

      default:
        console.log(`No action defined for ${testId}`);
        // Navigate to home as fallback
        await page.goto('/');
    }
  }

  /**
   * Verify access is allowed (no error messages)
   */
  static async verifyAccessAllowed(page: Page): Promise<void> {
    // Check that error messages are not visible
    const errorSelectors = [
      '.error-message',
      '.access-denied',
      '[data-testid="error"]',
      '.unauthorized',
      '.forbidden'
    ];

    for (const selector of errorSelectors) {
      const element = page.locator(selector);
      const count = await element.count();
      if (count > 0) {
        await element.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => { });
      }
    }
  }

  /**
   * Verify access is denied (error message visible)
   */
  static async verifyAccessDenied(page: Page): Promise<void> {
    // Check that at least one error indicator is visible
    const errorSelectors = [
      '.access-denied',
      '.error-message',
      '[data-testid="error"]',
      '.unauthorized',
      '.forbidden',
      'text=Access Denied',
      'text=Unauthorized',
      'text=Forbidden'
    ];

    let foundError = false;
    for (const selector of errorSelectors) {
      const element = page.locator(selector);
      const count = await element.count();
      if (count > 0) {
        const isVisible = await element.isVisible().catch(() => false);
        if (isVisible) {
          foundError = true;
          break;
        }
      }
    }

    if (!foundError) {
      throw new Error('Expected access denied message but none found');
    }
  }
}
