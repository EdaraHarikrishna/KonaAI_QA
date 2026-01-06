import { test } from '../../core/fixtures';
import { DbUtil } from '../../utils/DbUtil';
import * as XLSX from 'xlsx';
import * as path from 'path';

test.describe('Database Permissions Dump', () => {
    test('Fetch all permissions and dump to Excel', async () => {
        // Query to get ALL permissions for ALL roles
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

        console.log('--- Fetching all DB Permissions... ---');

        let records: any[] = [];
        try {
            records = await DbUtil.executeQuery(query);
            console.log(`Fetched ${records.length} records.`);
        } catch (err) {
            console.error('Query failed', err);
            throw err;
        }

        if (records.length === 0) {
            console.log('No records found to dump.');
            return;
        }

        // Group records by RoleName
        const groupedByRole = records.reduce((acc, record) => {
            if (!acc[record.RoleName]) {
                acc[record.RoleName] = [];
            }
            acc[record.RoleName].push(record);
            return acc;
        }, {} as { [key: string]: any[] });

        // Create Excel Workbook
        const wb = XLSX.utils.book_new();

        for (const roleName in groupedByRole) {
            const roleRecords = groupedByRole[roleName];
            const ws = XLSX.utils.json_to_sheet(roleRecords);

            // Adjust column widths (Optional)
            const wscols = [
                { wch: 20 }, // RoleName
                { wch: 30 }, // NavigationName
                { wch: 15 }, // UserActionName
                { wch: 10 }, // IsVisible
                { wch: 10 }  // IsAccessible
            ];
            ws['!cols'] = wscols;

            // Sheet name max length is 31 chars
            const safeSheetName = roleName.substring(0, 30).replace(/[:\\\/?*\[\]]/g, "");

            XLSX.utils.book_append_sheet(wb, ws, safeSheetName);
        }

        // Write file
        const outputPath = path.resolve(__dirname, '../../fixtures/data/DB_Permissions_By_Role.xlsx');
        XLSX.writeFile(wb, outputPath);

        console.log(`Successfully dumped data (Split by Role) to: ${outputPath}`);
    });
});
