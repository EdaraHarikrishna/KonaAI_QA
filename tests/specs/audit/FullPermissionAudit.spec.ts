import { test, expect } from '@fixtures';
import { ExcelUtil, PermissionRecord } from '@utils/ExcelUtil';
import { DbUtil } from '@utils/DbUtil';
import * as path from 'path';
import * as XLSX from 'xlsx';
import * as sql from 'mssql';

test.describe.serial('Full Role & Permission Audit Suite', () => {

    const excelPath = path.resolve(__dirname, '../../fixtures/data/RolePermissions.xlsx');
    const dumpPath = path.resolve(__dirname, '../../fixtures/data/DB_Permissions_By_Role.xlsx');
    const reportPath = path.resolve(__dirname, '../../fixtures/data/Unmatched_Permissions_Report.xlsx');

    let pool: sql.ConnectionPool | undefined;
    let excelPermissions: PermissionRecord[] = [];

    test.beforeAll(async () => {
        console.log('--- STARTING FULL AUDIT SUITE ---');
        // 1. Connection Check
        try {
            pool = await DbUtil.connect();
            console.log('✅ Step 1: Database Connection Established Successfully.');
        } catch (err) {
            console.error('❌ Step 1 FAILED: Could not connect to DB.', err);
            throw err;
        }

        // 2. Load Excel Data
        excelPermissions = ExcelUtil.readRolePermissions(excelPath);
        console.log(`✅ Step 2: Loaded ${excelPermissions.length} Expected Permissions from Excel.`);
    });

    test.afterAll(async () => {
        if (pool) {
            await pool.close();
            console.log('--- AUDIT SUITE COMPLETE ---');
        }
    });

    test('3. Dump Raw DB Data to Excel (Split by Role)', async () => {
        const query = `
            SELECT 
                RT.Name AS RoleName,
                N.Name AS NavigationName,
                UA.Name AS UserActionName,
                RNA.IsVisible,
                RNA.IsAccessible
            FROM [MetaData].[RoleNavigationUserAction] RNA
            JOIN [MetaData].[RoleType] RT ON RT.Id = RNA.RoleTypeId
            JOIN [MetaData].[NavigationUserAction] NUA ON NUA.Id = RNA.NavigationUserActionId
            JOIN [MetaData].[Navigation] N ON N.Id = NUA.NavigationId
            JOIN [MetaData].[UserAction] UA ON UA.Id = NUA.UserActionId
            ORDER BY RT.Name, N.Name
        `;

        const records = await DbUtil.executeQuery(query, undefined, pool);

        // Group by Role
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const groupedByRole = records.reduce((acc, record) => {
            if (!acc[record.RoleName]) acc[record.RoleName] = [];
            acc[record.RoleName].push(record);
            return acc;
        }, {} as { [key: string]: any[] });

        const wb = XLSX.utils.book_new();
        for (const roleName in groupedByRole) {
            const roleRecords = groupedByRole[roleName];
            const ws = XLSX.utils.json_to_sheet(roleRecords);
            // safe sheet name
            const safeSheetName = roleName.substring(0, 30).replace(/[:\\/?*[\]]/g, "");
            XLSX.utils.book_append_sheet(wb, ws, safeSheetName);
        }

        XLSX.writeFile(wb, dumpPath);
        console.log(`✅ Step 3: Raw DB Data Dumped to ${dumpPath}`);
    });

    test('4. Validate & Generate Unmatched Report (Bugs)', async () => {
        // Group Expected Permissions by Role
        const roleGroups = excelPermissions.reduce((acc, record) => {
            if (!acc[record.role]) acc[record.role] = [];
            acc[record.role].push(record);
            return acc;
        }, {} as { [role: string]: PermissionRecord[] });

        const roles = Object.keys(roleGroups);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const unmatchedByRole: { [role: string]: any[] } = {};
        let totalMismatches = 0;

        for (const role of roles) {
            // Fetch DB Permissions for this specific role to match logic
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

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            let dbRecords: any[] = [];
            try { dbRecords = await DbUtil.executeQuery(query, undefined, pool); }
            catch (e) { console.error(`Error fetching role ${role}`, e); continue; }

            const expectedRecords = roleGroups[role];
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const roleMismatches: any[] = [];

            for (const expected of expectedRecords) {
                const checkAction = (action: string, expectedVal: number) => {
                    const expectedBool = expectedVal === 1;
                    const dbMatch = dbRecords.find(d => d.NavigationName === expected.screen && d.UserActionName.toLowerCase() === action.toLowerCase());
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
                totalMismatches += roleMismatches.length;
            }
        }

        if (totalMismatches > 0) {
            const wb = XLSX.utils.book_new();
            for (const roleName in unmatchedByRole) {
                const safeSheetName = roleName.substring(0, 30).replace(/[:\\\/?*\[\]]/g, "");
                const ws = XLSX.utils.json_to_sheet(unmatchedByRole[roleName]);
                ws['!cols'] = [{ wch: 20 }, { wch: 25 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }];
                XLSX.utils.book_append_sheet(wb, ws, safeSheetName);
            }
            XLSX.writeFile(wb, reportPath);
            console.log(`⚠️  Step 4: Found ${totalMismatches} mismatches. Report saved to ${reportPath}`);
        } else {
            console.log('✅ Step 4: SUCCESS! All DB Permissions match the Excel file.');
        }
    });

});
