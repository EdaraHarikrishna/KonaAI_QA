const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

const outputDir = path.resolve(__dirname, '../tests/fixtures/data');
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

const outputPath = path.join(outputDir, 'RolePermissions.xlsx');

// Prepare Data
// Row 1: Headers
const row1 = ["", "", "Instance Admin", "", "", "", "Client IT", "", "", "", "Client Admin", "", "", ""];
// Row 2: Sub Headers
const row2 = ["Side Navigation Menu", "Submodule / Screen", "View", "Add", "Edit", "Delete", "View", "Add", "Edit", "Delete", "View", "Add", "Edit", "Delete"];

// Row 3: Data Example
const row3 = ["Clients", "All Clients List", 1, 1, 1, 1, "No Access to Screen", "", "", "", "No Access to Screen", "", "", ""];
const row4 = ["Summary", "Client details", 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0];

const data = [row1, row2, row3, row4];

const wb = XLSX.utils.book_new();
const ws = XLSX.utils.aoa_to_sheet(data);

// Merge cells for Role Names
// s: start, e: end, r: row, c: col (0-indexed)
if (!ws['!merges']) ws['!merges'] = [];
ws['!merges'].push({ s: { r: 0, c: 2 }, e: { r: 0, c: 5 } }); // Instance Admin
ws['!merges'].push({ s: { r: 0, c: 6 }, e: { r: 0, c: 9 } }); // Client IT
ws['!merges'].push({ s: { r: 0, c: 10 }, e: { r: 0, c: 13 } }); // Client Admin

XLSX.utils.book_append_sheet(wb, ws, "RolePermissions");

XLSX.writeFile(wb, outputPath);

console.log(`Created template at: ${outputPath}`);
