/**
 * Test Tags for organizing and filtering test execution
 * Usage: test.describe(Tags.SMOKE, () => { ... })
 */
export const Tags = {
    // Execution Priority
    SMOKE: '@smoke',
    REGRESSION: '@regression',
    SANITY: '@sanity',

    // Criticality
    CRITICAL: '@critical',
    HIGH: '@high',
    MEDIUM: '@medium',
    LOW: '@low',

    // Performance
    SLOW: '@slow',
    FAST: '@fast',

    // Feature Areas
    AUTH: '@auth',
    PROJECT: '@project',
    USER: '@user',
    ADMIN: '@admin',
    REPORTS: '@reports',

    // Test Types
    E2E: '@e2e',
    INTEGRATION: '@integration',
    API: '@api',
    UI: '@ui',

    // Special
    FLAKY: '@flaky',
    SKIP_CI: '@skip-ci',
    MANUAL: '@manual'
} as const;

export type Tag = typeof Tags[keyof typeof Tags];

/**
 * Test Timeouts for different test categories
 */
export const TestTimeouts = {
    QUICK: 30_000,      // 30 seconds - Unit-like tests
    STANDARD: 60_000,   // 1 minute - Standard E2E
    SLOW: 120_000,      // 2 minutes - Complex workflows
    HEAVY: 300_000,     // 5 minutes - Data-heavy operations
    INTEGRATION: 180_000 // 3 minutes - External integrations
} as const;

/**
 * Visual Testing Thresholds
 */
export const VisualThresholds = {
    STRICT: 0.01,    // 1% - Critical UI elements
    STANDARD: 0.05,  // 5% - General pages
    RELAXED: 0.10    // 10% - Dynamic content areas
} as const;
