import { FullConfig } from '@playwright/test';

async function globalSetup(config: FullConfig) {
  process.env.RUN_ID = new Date().toISOString().replace(/[:.]/g, '-');
}

export default globalSetup;
