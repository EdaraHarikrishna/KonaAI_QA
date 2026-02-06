/**
 * Multi-Environment Configuration
 * Centralized configuration for different environments (dev, staging, prod)
 */

export interface EnvironmentConfig {
    name: string;
    baseURL: string;
    apiURL: string;
    database: DatabaseConfig;
    auth: AuthConfig;
    features: FeatureFlags;
    timeouts: TimeoutConfig;
}

export interface DatabaseConfig {
    host: string;
    port: number;
    database: string;
    user?: string;
    password?: string;
    trustServerCertificate?: boolean;
}

export interface AuthConfig {
    loginURL: string;
    logoutURL: string;
    tokenEndpoint: string;
    defaultUsers: {
        admin: UserCredentials;
        user: UserCredentials;
        guest: UserCredentials;
    };
}

export interface UserCredentials {
    email: string;
    password: string;
    role: string;
}

export interface FeatureFlags {
    selfHealing: boolean;
    visualRegression: boolean;
    accessibility: boolean;
    performanceMonitoring: boolean;
    apiTesting: boolean;
}

export interface TimeoutConfig {
    default: number;
    navigation: number;
    action: number;
    assertion: number;
}

/**
 * Environment configurations
 */
export const environments: Record<string, EnvironmentConfig> = {
    dev: {
        name: 'Development',
        baseURL: 'https://konaai-dev.mykonaai.com',
        apiURL: 'https://api-dev.mykonaai.com',
        database: {
            host: 'dev-db.mykonaai.com',
            port: 1433,
            database: 'KonaAI_Dev',
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            trustServerCertificate: true
        },
        auth: {
            loginURL: '/login',
            logoutURL: '/logout',
            tokenEndpoint: '/api/auth/token',
            defaultUsers: {
                admin: {
                    email: 'admin.dev@konaai.com',
                    password: process.env.ADMIN_PASSWORD || 'Admin@123',
                    role: 'Admin'
                },
                user: {
                    email: 'user.dev@konaai.com',
                    password: process.env.USER_PASSWORD || 'User@123',
                    role: 'User'
                },
                guest: {
                    email: 'guest.dev@konaai.com',
                    password: process.env.GUEST_PASSWORD || 'Guest@123',
                    role: 'Guest'
                }
            }
        },
        features: {
            selfHealing: true,
            visualRegression: true,
            accessibility: true,
            performanceMonitoring: true,
            apiTesting: true
        },
        timeouts: {
            default: 30000,
            navigation: 30000,
            action: 10000,
            assertion: 5000
        }
    },

    dit: {
        name: 'DIT (Development Integration Testing)',
        baseURL: 'https://konaai-dit.mykonaai.com',
        apiURL: 'https://api-dit.mykonaai.com',
        database: {
            host: 'dit-db.mykonaai.com',
            port: 1433,
            database: 'KonaAI_DIT',
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            trustServerCertificate: true
        },
        auth: {
            loginURL: '/login',
            logoutURL: '/logout',
            tokenEndpoint: '/api/auth/token',
            defaultUsers: {
                admin: {
                    email: 'admin@konaai.com',
                    password: process.env.ADMIN_PASSWORD || 'Admin@123',
                    role: 'Admin'
                },
                user: {
                    email: 'user@konaai.com',
                    password: process.env.USER_PASSWORD || 'User@123',
                    role: 'User'
                },
                guest: {
                    email: 'guest@konaai.com',
                    password: process.env.GUEST_PASSWORD || 'Guest@123',
                    role: 'Guest'
                }
            }
        },
        features: {
            selfHealing: true,
            visualRegression: true,
            accessibility: true,
            performanceMonitoring: true,
            apiTesting: true
        },
        timeouts: {
            default: 30000,
            navigation: 30000,
            action: 10000,
            assertion: 5000
        }
    },

    staging: {
        name: 'Staging',
        baseURL: 'https://staging.konaai.com',
        apiURL: 'https://api-staging.konaai.com',
        database: {
            host: 'staging-db.konaai.com',
            port: 1433,
            database: 'KonaAI_Staging',
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            trustServerCertificate: false
        },
        auth: {
            loginURL: '/login',
            logoutURL: '/logout',
            tokenEndpoint: '/api/auth/token',
            defaultUsers: {
                admin: {
                    email: 'admin.staging@konaai.com',
                    password: process.env.ADMIN_PASSWORD || '',
                    role: 'Admin'
                },
                user: {
                    email: 'user.staging@konaai.com',
                    password: process.env.USER_PASSWORD || '',
                    role: 'User'
                },
                guest: {
                    email: 'guest.staging@konaai.com',
                    password: process.env.GUEST_PASSWORD || '',
                    role: 'Guest'
                }
            }
        },
        features: {
            selfHealing: true,
            visualRegression: true,
            accessibility: true,
            performanceMonitoring: true,
            apiTesting: true
        },
        timeouts: {
            default: 45000,
            navigation: 45000,
            action: 15000,
            assertion: 10000
        }
    },

    prod: {
        name: 'Production',
        baseURL: 'https://konaai.com',
        apiURL: 'https://api.konaai.com',
        database: {
            host: 'prod-db.konaai.com',
            port: 1433,
            database: 'KonaAI_Prod',
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            trustServerCertificate: false
        },
        auth: {
            loginURL: '/login',
            logoutURL: '/logout',
            tokenEndpoint: '/api/auth/token',
            defaultUsers: {
                admin: {
                    email: process.env.PROD_ADMIN_EMAIL || '',
                    password: process.env.PROD_ADMIN_PASSWORD || '',
                    role: 'Admin'
                },
                user: {
                    email: process.env.PROD_USER_EMAIL || '',
                    password: process.env.PROD_USER_PASSWORD || '',
                    role: 'User'
                },
                guest: {
                    email: process.env.PROD_GUEST_EMAIL || '',
                    password: process.env.PROD_GUEST_PASSWORD || '',
                    role: 'Guest'
                }
            }
        },
        features: {
            selfHealing: false, // Disabled in prod for stability
            visualRegression: true,
            accessibility: true,
            performanceMonitoring: true,
            apiTesting: false // Don't run API tests against prod
        },
        timeouts: {
            default: 60000,
            navigation: 60000,
            action: 20000,
            assertion: 15000
        }
    }
};

/**
 * Get current environment configuration
 */
export function getEnvironment(): EnvironmentConfig {
    const envName = process.env.ENV || process.env.ENVIRONMENT || 'dit';
    const config = environments[envName.toLowerCase()];

    if (!config) {
        console.warn(`Unknown environment: ${envName}, falling back to 'dit'`);
        return environments.dit;
    }

    return config;
}

/**
 * Get environment by name
 */
export function getEnvironmentByName(name: string): EnvironmentConfig {
    const config = environments[name.toLowerCase()];

    if (!config) {
        throw new Error(`Environment not found: ${name}`);
    }

    return config;
}

/**
 * Check if feature is enabled
 */
export function isFeatureEnabled(feature: keyof FeatureFlags): boolean {
    const env = getEnvironment();
    return env.features[feature];
}

/**
 * Get user credentials for current environment
 */
export function getUserCredentials(role: 'admin' | 'user' | 'guest'): UserCredentials {
    const env = getEnvironment();
    return env.auth.defaultUsers[role];
}

/**
 * Example usage:
 * 
 * // In playwright.config.ts:
 * import { getEnvironment } from './tests/config/environments';
 * 
 * const env = getEnvironment();
 * 
 * export default defineConfig({
 *   use: {
 *     baseURL: env.baseURL,
 *     actionTimeout: env.timeouts.action,
 *     navigationTimeout: env.timeouts.navigation
 *   }
 * });
 * 
 * // In tests:
 * import { getUserCredentials } from '@config/environments';
 * 
 * const adminCreds = getUserCredentials('admin');
 * await page.fill('[name="email"]', adminCreds.email);
 * await page.fill('[name="password"]', adminCreds.password);
 * 
 * // Run tests against specific environment:
 * ENV=staging npx playwright test
 * ENV=prod npx playwright test --grep @smoke
 */
