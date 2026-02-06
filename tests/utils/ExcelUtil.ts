import * as XLSX from 'xlsx';

export interface PermissionRecord {
    role: string;
    screen: string;
    navigation: string;
    permissions: {
        view: number;
        add: number;
        edit: number;
        delete: number;
    };
}

export class ExcelUtil {
    /**
     * Reads role permissions from the control Excel file.
     * Assumes Row 1 has Role Names (merged) and Row 2 has Action Headers.
     * Columns A and B are Navigation and Screen.
     */
    static readRolePermissions(filePath: string): PermissionRecord[] {
        const workbook = XLSX.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        // Convert to JSON with array of arrays to handle headers manually
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });

        if (data.length < 3) {
            throw new Error('Excel file must have at least 2 header rows and data.');
        }

        const roleHeaderRow = data[0]; // Row 1: Instance Admin, Client IT...
        const actionHeaderRow = data[1]; // Row 2: View, Add, Edit, Delete...

        const records: PermissionRecord[] = [];

        // Identify Roles and their start columns
        // Role headers are often merged. In sheet_to_json, merged cells might fill only top-left.
        // We need to look at the ranges if possible, or just repeat the name.
        // However, a simple approach is to scan row 0.

        // Map column index to Role Name
        const colIndexToRole: { [index: number]: string } = {};
        let currentRole = '';

        // Start from column 2 (index 2) as 0 and 1 are Nav/Screen
        for (let i = 2; i < roleHeaderRow.length; i++) {
            if (roleHeaderRow[i]) {
                currentRole = roleHeaderRow[i];
            }
            if (currentRole) {
                colIndexToRole[i] = currentRole;
            }
        }

        // Iterate Data Rows (starting from index 2)
        for (let r = 2; r < data.length; r++) {
            const row = data[r];
            const navigation = row[0] || '';
            const screen = row[1] || '';

            if (!screen) continue; // Skip empty rows

            // Iterate through role columns
            for (let c = 2; c < row.length; c += 4) { // Jump by 4 (View, Add, Edit, Delete)
                const role = colIndexToRole[c];
                if (!role) continue;

                // Ensure we have enough columns for this role
                // View, Add, Edit, Delete
                const viewVal = row[c];
                const addVal = row[c + 1];
                const editVal = row[c + 2];
                const deleteVal = row[c + 3];

                // Normalize '1' / '0' / 'No Access'
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const parseVal = (val: any) => {
                    if (val === 1 || val === '1' || val === true) return 1;
                    return 0;
                };

                records.push({
                    role: role,
                    navigation: navigation,
                    screen: screen,
                    permissions: {
                        view: parseVal(viewVal),
                        add: parseVal(addVal),
                        edit: parseVal(editVal),
                        delete: parseVal(deleteVal)
                    }
                });
            }
        }

        return records;
    }
}
