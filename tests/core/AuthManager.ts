import { Page, BrowserContext } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import users from '../data/users.json';
import { logger } from '../utils/logger.util';
import * as fs from 'fs';
import * as path from 'path';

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

  static getCredentials(role: UserRole) {
    const user = users.find(u => u.role === role);
    if (!user) throw new Error(`User with role ${role} not found`);
    return { username: user.username, password: user.password };
  }
}
