import { Browser, BrowserContext, Page, BrowserContextOptions } from '@playwright/test';

export class BrowserManager {
  static async createContext(browser: Browser, storageState?: string): Promise<BrowserContext> {
    const options: BrowserContextOptions = {
      viewport: null,
    };

    if (storageState) {
      options.storageState = storageState;
    }

    const context = await browser.newContext(options);
    return context;
  }

  static async createPage(context: BrowserContext): Promise<Page> {
    return await context.newPage();
  }
}
