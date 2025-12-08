import { test, expect } from '../../core/fixtures';
import users from '../../data/users.json';

test.describe('Authentication Sanity', () => {
  for (const user of users) {
    test(`Login as ${user.role}`, async ({ auth }) => {
      const page = await auth.loginAs(user.role as any);
      await expect(page).toHaveURL(/dashboard|home/); // Adapt URL pattern as needed
      await page.close();
    });
  }
});
