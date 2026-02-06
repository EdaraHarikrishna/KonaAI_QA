import { Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import users from '../data/users.json';
import { logger } from '../utils/logger.util';

export type UserRole = 'Guest' | 'InstanceAdmin' | 'ClientAdmin' | 'DataManager' | 'L1User' | 'L2User' | 'ClientIT';

export class AuthManager {
  static async loginAs(page: Page, role: UserRole): Promise<void> {
    const user = users.find(u => u.role === role);
    if (!user) throw new Error(`User with role ${role} not found`);

    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(user.username, user.password);

    // Validate success
    try {
      await loginPage.verifyLoginSuccess();
      logger.info(`Successfully logged in as ${role}`);
    } catch (e) {
      logger.error(`Login failed for ${role}`);
      throw e;
    }
  }

  /**
   * Fast login using API to bypass UI (Hybrid Approach)
   */
  static async loginViaApi(page: Page, role: UserRole): Promise<void> {
    const user = users.find(u => u.role === role);
    if (!user) throw new Error(`User with role ${role} not found`);

    const baseUrl = process.env.BASE_URL || 'https://konaai-sit.mykonaai.com';
    const loginEndpoint = `${baseUrl}/api/v1/Login`;

    logger.info(`🚀 API Login: Authenticating as ${role}...`);

    const response = await page.request.post(loginEndpoint, {
      data: {
        userName: user.username,
        password: Buffer.from(user.password).toString('base64'),
        GrantType: 'password'
      }
    });

    if (!response.ok()) {
      throw new Error(`API Login Failed: ${response.status()} ${await response.text()}`);
    }

    const authData = await response.json();
    // Use heuristic to find token
    const token = authData.token || authData.accessToken || authData.value;

    if (!token) {
      throw new Error('API Login success but no token found in response');
    }

    // Inject into browser
    await page.goto(baseUrl);
    await page.evaluate((t) => {
      localStorage.setItem('auth_token', t);
      localStorage.setItem('token', t);
      document.cookie = `auth_token=${t}; path=/`;
    }, token);

    await page.reload();
    logger.info(`✅ API Login Successful: ${role} context ready.`);
  }

  static getCredentials(role: UserRole) {
    const user = users.find(u => u.role === role);
    if (!user) throw new Error(`User with role ${role} not found`);
    return { username: user.username, password: user.password };
  }
}
