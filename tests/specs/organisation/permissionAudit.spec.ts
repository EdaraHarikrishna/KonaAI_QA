
import { test, expect } from '../../core/fixtures';
import { ExcelUtil, PermissionRecord } from '../../utils/ExcelUtil';
import { DbUtil } from '../../utils/DbUtil';
import * as path from 'path';

test.describe('Role Permission Audit (Excel vs DB)', () => {

    const excelPath = path.resolve(__dirname, '../../fixtures/data/RolePermissions.xlsx');
    let excelPermissions: PermissionRecord[] = [];
    let pool: any;

    test.beforeAll(async () => {
        console.log(`Reading Excel from: ${excelPath}`);
        excelPermissions = ExcelUtil.readRolePermissions(excelPath);
        expect(excelPermissions.length).toBeGreaterThan(0);
        console.log(`Loaded ${excelPermissions.length} permission items from Excel.`);

        // Connect to DB once using defaults from DbUtil
        try {
            pool = await DbUtil.connect();
            console.log('Database connection pool established.');
        } catch (err) {
            console.error('Failed to establish DB connection pool:', err);
            throw err;
        }
    });

    test.afterAll(async () => {
        if (pool) {
            console.log('Closing Database connection pool.');
            await pool.close();
        }
    });

    test('Verify all roles in Excel match DB Permissions', async () => {
        // Group by Role
        const roleGroups = excelPermissions.reduce((acc, record) => {
            if (!acc[record.role]) acc[record.role] = [];
            acc[record.role].push(record);
            return acc;
        }, {} as { [role: string]: PermissionRecord[] });

        const roles = Object.keys(roleGroups);
        const allMismatches: any[] = [];
        const matchedRoles: string[] = [];

        for (const role of roles) {
            await test.step(`Verify Role: ${role}`, async () => {
                console.log(`\n--- verifying Role: ${role} ---`);

                // Fetch DB Permissions
                const query = `
                    SELECT 
                        N.Name AS NavigationName,
                        UA.Name AS UserActionName,
                        RNA.IsVisible,
                        RNA.IsAccessible
                    FROM [MetaData].[RoleNavigationUserAction] RNA
                    JOIN [MetaData].[RoleType] RT ON RT.Id = RNA.RoleTypeId
                    JOIN [MetaData].[NavigationUserAction] NUA ON NUA.Id = RNA.NavigationUserActionId
                    JOIN [MetaData].[Navigation] N ON N.Id = NUA.NavigationId
                    JOIN [MetaData].[UserAction] UA ON UA.Id = NUA.UserActionId
                    WHERE RT.Name = '${role}'
                `;

                let dbRecords: any[] = [];
                try {
                    // Use persistent pool
                    dbRecords = await DbUtil.executeQuery(query, undefined, pool);
                } catch (err: any) {
                    console.error(`DB Query failed for role ${role}:`, err);
                    allMismatches.push({ role, error: `DB Error: ${err.message}` });
                    return;
                }

                if (dbRecords.length === 0) {
                    console.error(`ERROR: No DB records found for Role: ${role}`);
                    // If Excel expects permissions (which it does), this is a mismatch
                    allMismatches.push({ role, error: 'No permissions in DB' });
                    return;
                }

                const expectedRecords = roleGroups[role];
                let roleMismatches = 0;

                for (const expected of expectedRecords) {
                    // Find corresponding DB Record
                    const dbMatch = dbRecords.find(d => d.NavigationName === expected.screen);

                    if (!dbMatch) {
                        const hasExpectedAccess = expected.permissions.view || expected.permissions.add || expected.permissions.edit || expected.permissions.delete;
                        if (hasExpectedAccess) {
                            console.error(`Mismatch: Screen '${expected.screen}' not found in DB for role '${role}'`);
                            allMismatches.push({ role, screen: expected.screen, type: 'Missing in DB' });
                            roleMismatches++;
                        }
                        continue;
                    }

                    // Action Mapping:
                    // userAction in DB is 'View', 'Add', 'Edit', 'Delete'
                    // Correct approach: filter all DB records for this Screen
                    const dbActions = dbRecords.filter(d => d.NavigationName === expected.screen);

                    // Helper to check specific action in DB records for this screen
                    const checkDbAction = (actionName: string, excelVal: number) => {
                        const match = dbActions.find(d => d.UserActionName.toLowerCase() === actionName.toLowerCase());
                        // If match found, check IsAccessible. If not found, assume 0?
                        const dbAccess = match ? (match.IsAccessible === 1 || match.IsAccessible === true) : false;
                        const excelBool = excelVal === 1;

                        if (dbAccess !== excelBool) {
                            allMismatches.push({
                                role,
                                Date,
                                screen: expected.screen,
                                action: actionName,
                                expected: excelBool,
                                actual: dbAccess,
                                reason: match ? 'Value Mismatch' : 'Action Missing in DB'
                            });
                            roleMismatches++;
                        }
                    };

                    checkDbAction('View', expected.permissions.view);
                    checkDbAction('Add', expected.permissions.add);
                    checkDbAction('Edit', expected.permissions.edit);
                    checkDbAction('Delete', expected.permissions.delete);
                }

                if (roleMismatches === 0) {
                    matchedRoles.push(role);
                }
            });
        }

        // Final Report
        console.log('\n--- AUDIT SUMMARY ---');
        console.log(`Matched Roles: ${matchedRoles.join(', ')}`);
        console.log(`Total Mismatches: ${allMismatches.length}`);

        if (allMismatches.length > 0) {
            console.log('\nFAILED: The following permissions do not match the Excel Control File:');
            console.table(allMismatches);
        } else {
            console.log('\nSUCCESS: DB Permissions match Excel File exactly!');
        }

        expect(allMismatches.length, `Found ${allMismatches.length} mismatches between Excel and DB`).toBe(0);
    });
});
