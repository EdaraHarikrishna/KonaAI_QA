import { Page } from '@playwright/test';
import { UserRole, USERS } from '../../config/users.config';

/**
 * Logs in a user based on their role.
 * @param page Playwright Page object
 * @param role UserRole enum value
 */
export async function loginUser(page: Page, role: UserRole) {
    const user = USERS[role];
    if (!user) {
        throw new Error(`No credentials found for role: ${role}`);
    }

    // Navigate to login page
    await page.goto('/login');

    // Selectors provided by user
    const emailInput = "//input[@id='email']";
    const passwordInput = "//input[@id='password']";
    const signInBtn = "//span[normalize-space()='Sign In']";

    await page.fill(emailInput, user.username);
    await page.fill(passwordInput, user.password || '');

    await page.click(signInBtn);

    // Wait for successful login (e.g., URL change or dashboard element)
    // Adjust this wait condition based on actual app behavior
    await page.waitForLoadState('networkidle');
}

/**
 * Retrieves credentials for a specific role.
 */
export function getUserCredentials(role: UserRole) {
    return USERS[role];
}
