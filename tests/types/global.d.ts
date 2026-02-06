
declare global {
    namespace NodeJS {
        interface ProcessEnv {
            // Core Config
            BASE_URL: string;
            CI?: string;
            AUTO_HEAL?: string;

            // Credentials
            DB_USER?: string;
            DB_PASSWORD?: string;
            DB_SERVER?: string;
            DB_DATABASE?: string;

            // LLM for AI Healing
            LLM_API_KEY?: string;

            // Node Env
            NODE_ENV?: 'development' | 'production' | 'test';
        }
    }
}

import { Logger } from 'winston';

declare module '@playwright/test' {
    interface Page {
        logger: Logger;
    }
}

export { };
