import { Page, BrowserContext } from '@playwright/test';
import { AuthManager, UserRole } from '../core/AuthManager';
import { BrowserManager } from '../core/BrowserManager';
import { Logger } from 'winston';

export const authFixture = {
    auth: async ({ browser, customLogger }: { browser: any, customLogger: Logger }, use: (r: any) => Promise<void>) => {
        const contexts: BrowserContext[] = [];

        await use({
            loginAs: async (role: UserRole) => {
                const context = await BrowserManager.createContext(browser);
                contexts.push(context);
                const page = await BrowserManager.createPage(context);
                (page as any).logger = customLogger;
                customLogger.info(`Logging in as ${role}`);
                await AuthManager.loginAs(page, role);
                return page;
            },
            getCreds: (role: UserRole) => {
                return AuthManager.getCredentials(role);
            }
        });

        for (const context of contexts) {
            await context.close();
        }
    }
};

export type AuthFixture = {
    auth: {
        loginAs: (role: UserRole) => Promise<Page>;
        getCreds: (role: UserRole) => { username: string, password: string };
    };
};
