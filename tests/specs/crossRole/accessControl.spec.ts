import { test, expect } from '../../core/fixtures';
import { AccessControlActions } from '../../pages/AccessControlActions';
import { modulePermissions, hasModuleAccess } from '../../core/ModulePermissions';
import { UserRole } from '../../core/AuthManager';

// Legacy map for test actions
const testIdToModuleMap: Record<string, string> = {
    'TS_001': 'ProjectManagement',
    'TS_002': 'Admin',
    'TS_004': 'ProjectManagement.Create',
    'TS_005': 'ProjectManagement.Create',
    'TS_006': 'ProjectManagement',
};

// Get all modules for testing
const modules = Object.keys(modulePermissions);

test.describe('Cross-Role Access Control', () => {
    test.beforeAll(async () => {
        console.log('🚀 Starting Test Suite: Cross-Role Access Control');
    });

    test.afterAll(async () => {
        console.log('🏁 Completed Test Suite: Cross-Role Access Control');
    });

    for (const module of modules) {
        const definition = modulePermissions[module];
        if (!definition) continue;

        test.describe(`${module}: ${definition.description}`, () => {
            // Test all 7 roles for thorough coverage
            const allRoles: UserRole[] = [
                'Guest',
                'InstanceAdmin',
                'ClientAdmin',
                'DataManager',
                'L1User',
                'L2User',
                'ClientIT'
            ];

            for (const role of allRoles) {
                const isAllowed = hasModuleAccess(module, role);

                test(`${role} should ${isAllowed ? 'allow' : 'deny'} access`, async ({ auth }) => {
                    // Add annotations
                    test.info().annotations.push({ type: 'module', description: module });
                    test.info().annotations.push({ type: 'role', description: role });

                    // Skip if filtering by specific role
                    if (process.env.ROLE && process.env.ROLE !== role) {
                        test.skip();
                    }

                    // Login as role
                    const page = await auth.loginAs(role);

                    // Perform action for this module
                    // Map module to test ID for backward compatibility
                    const testId = Object.keys(testIdToModuleMap).find(
                        key => testIdToModuleMap[key] === module
                    ) || 'TS_001';

                    await AccessControlActions.performActionForTestId(testId, page);

                    // Verify access based on expected result
                    if (isAllowed) {
                        await AccessControlActions.verifyAccessAllowed(page);
                    } else {
                        await AccessControlActions.verifyAccessDenied(page);
                    }

                    await page.close();
                });
            }
        });
    }
});

