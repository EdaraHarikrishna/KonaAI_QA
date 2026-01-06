import { test, expect } from '../../core/fixtures';
import { ExcelUtil, PermissionRecord } from '../../utils/ExcelUtil';
import { DbUtil } from '../../utils/DbUtil';
import * as path from 'path';
import * as XLSX from 'xlsx';

test.describe('Role Permission Audit - Report Unmatched to Excel', () => {

    const excelPath = path.resolve(__dirname, '../../fixtures/data/RolePermissions.xlsx');
    const outputPath = path.resolve(__dirname, '../../fixtures/data/Unmatched_Permissions_Report.xlsx');

    let excelPermissions: PermissionRecord[] = [];
    let pool: any;

    test.beforeAll(async () => {
        console.log(`Reading Expected Permissions from: ${excelPath}`);
        excelPermissions = ExcelUtil.readRolePermissions(excelPath);
        expect(excelPermissions.length).toBeGreaterThan(0);

        try {
            pool = await DbUtil.connect();
            console.log('Database connection established.');
        } catch (err) {
            console.error('Failed to connect to DB:', err);
            throw err;
        }
    });

    test.afterAll(async () => {
        if (pool) {
            await pool.close();
        }
    });

    test('Validate All Roles and Generate Unmatched Excel Report', async () => {
        // Group Expected Permissions by Role
        const roleGroups = excelPermissions.reduce((acc, record) => {
            if (!acc[record.role]) acc[record.role] = [];
            acc[record.role].push(record);
            return acc;
        }, {} as { [role: string]: PermissionRecord[] });

        const roles = Object.keys(roleGroups);
        const allUnmatched: any[] = []; // store for console log if needed
        const unmatchedByRole: { [role: string]: any[] } = {};

        for (const role of roles) {
            console.log(`Auditing Role: ${role} ...`);

            // 1. Fetch Actual DB Permissions for this Role
            const query = `
                SELECT 
                    N.Name AS NavigationName,
                    UA.Name AS UserActionName,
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
                dbRecords = await DbUtil.executeQuery(query, undefined, pool);
            } catch (err) {
                console.error(`Error querying role ${role}:`, err);
                continue;
            }

            const expectedRecords = roleGroups[role];
            const roleMismatches: any[] = [];

            // 2. Compare Expected vs Actual
            for (const expected of expectedRecords) {
                // Determine Expected Boolean for each Action
                const checkAction = (action: string, expectedVal: number) => {
                    // Check if Action is expected to be ON (1)
                    // If Expected is 0, strict check depends on requirement, but usually we care if Expected=1 and Actual=0
                    // Or if Expected=0 and Actual=1. exact match.

                    const expectedBool = expectedVal === 1;

                    // Find in DB
                    const dbMatch = dbRecords.find(d =>
                        d.NavigationName === expected.screen &&
                        d.UserActionName.toLowerCase() === action.toLowerCase()
                    );

                    const dbBool = dbMatch ? (dbMatch.IsAccessible === true || dbMatch.IsAccessible === 1) : false;

                    if (expectedBool !== dbBool) {
                        roleMismatches.push({
                            Role: role,
                            Screen: expected.screen,
                            Action: action,
                            Expected: expectedBool ? 'Allowed' : 'Denied',
                            Actual: dbBool ? 'Allowed' : 'Denied',
                            Status: 'MISMATCH'
                        });
                    }
                };

                checkAction('View', expected.permissions.view);
                checkAction('Add', expected.permissions.add);
                checkAction('Edit', expected.permissions.edit);
                checkAction('Delete', expected.permissions.delete);
            }

            if (roleMismatches.length > 0) {
                unmatchedByRole[role] = roleMismatches;
                allUnmatched.push(...roleMismatches);
                console.log(`Found ${roleMismatches.length} mismatches for ${role}`);
            }
        }

        // 3. Generate Excel Report for Unmatched
        if (Object.keys(unmatchedByRole).length === 0) {
            console.log('SUCCESS: No mismatches found. No Excel report generated.');
        } else {
            console.log('Generating Unmatched Excel Report...');
            const wb = XLSX.utils.book_new();

            for (const roleName in unmatchedByRole) {
                const sheetName = roleName.substring(0, 30).replace(/[:\\\/?*\[\]]/g, "");
                const ws = XLSX.utils.json_to_sheet(unmatchedByRole[roleName]);

                // Styling columns
                ws['!cols'] = [{ wch: 20 }, { wch: 25 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }];

                XLSX.utils.book_append_sheet(wb, ws, sheetName);
            }

            XLSX.writeFile(wb, outputPath);
            console.log(`Unmatched Report Saved to: ${outputPath}`);
        }
    });

});
