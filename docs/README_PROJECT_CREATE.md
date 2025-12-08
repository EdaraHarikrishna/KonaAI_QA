# Project Management - Create Project Tests

## Overview
Comprehensive test suite for Project Create functionality including field validation, form interactions, and data verification.

## Test Cases

### TS_004: Verify Project Create form fields and validation
**Objective**: Verify all form fields are present and can be filled, then cleared

**Steps**:
1. Login as InstanceAdmin
2. Navigate to Projects menu
3. Click Create Project button
4. Verify Create Project popup appears
5. Verify all form fields are present
6. Fill complete project form with test data
7. Clear all fields
8. Verify all fields are cleared

**Expected Result**: All fields should be visible, fillable, and clearable

---

### TS_005: Verify Project Create - Individual Field Validation
**Objective**: Test each field individually to ensure proper functionality

**Steps**:
1. Login as InstanceAdmin
2. Navigate to Projects and open Create form
3. Test each field individually:
   - Project Name
   - Audit Responsibility dropdown
   - Risk Area dropdown
   - Project Scope textarea
   - Start Date (format: dd-mm-yyyy)
   - End Date (format: dd-mm-yyyy)
   - Module selection (PCI, SOC, TMS radio buttons)
   - Country dropdown
   - Business Unit dropdown
   - Business Department dropdown
4. Clear all fields and verify

**Expected Result**: Each field should accept input correctly

---

### TS_006: Verify Projects menu accessibility
**Objective**: Verify Projects menu is accessible after login

**Steps**:
1. Login as InstanceAdmin
2. Verify Projects menu is visible
3. Click Projects menu
4. Verify Create Project button is enabled

**Expected Result**: Projects menu should be accessible and Create button enabled

---

## XPath Locators

All locators are stored in: `tests/locators/projectManagement/projectCreate.yml`

### Navigation
- Projects Menu: `//span[normalize-space()='Projects']`
- Organisation Menu: `//span[normalize-space()='Organisation']`

### Buttons
- Create Project: `//button[@type='button']`
- Clear: `//button[normalize-space()='Clear']`

### Popup
- Create Project Title: `//h2[normalize-space()='Create Project']`

### Form Fields
- Project Name: `//input[@id='projectName']`
- Project Scope: `//textarea[@id='projectScope']`
- Start Date: `//input[@id='startDate']` (Format: dd-mm-yyyy)
- End Date: `//input[@id='endDate']` (Format: dd-mm-yyyy)

### Dropdowns
- Audit Responsibility: `//select[@id='auditResponsibility']`
- Risk Area: `//select[@id='riskArea']`
- Country: `//select[@id='country']`
- Business Unit: `//select[@id='businessUnit']`
- Business Department: `//select[@id='businessDepartment']`

### Module Radio Buttons
- PCI: `//input[@id='pci']`
- SOC: `//input[@id='soc']`
- TMS: `//input[@id='tms']`

---

## Test Data

Test data is stored in: `tests/data/projectTestData.json`

### Valid Project Data
```json
{
  "projectName": "Automation Test Project",
  "auditResponsibility": "Internal Audit",
  "riskArea": "Financial",
  "projectScope": "Test project scope",
  "startDate": "01-01-2024",
  "endDate": "31-12-2024",
  "module": "pci",
  "country": "United States",
  "businessUnit": "IT",
  "businessDepartment": "Engineering"
}
```

---

## Running Tests

### Run all Project Create tests
```bash
npx playwright test projectCreate --headed
```

### Run specific test by ID
```bash
npx playwright test --grep "TS_004"
npx playwright test --grep "TS_005"
npx playwright test --grep "TS_006"
```

### Run with specific role
```bash
ROLE=InstanceAdmin npx playwright test projectCreate
```

---

## Page Object

**File**: `tests/pages/ProjectManagement/ProjectCreatePage.ts`

### Key Methods:
- `navigateToProjects()` - Navigate to Projects menu
- `clickCreateProject()` - Click Create Project button
- `verifyCreateProjectPopup()` - Verify popup appears
- `verifyAllFieldsPresent()` - Verify all form fields
- `fillCompleteProjectForm(data)` - Fill entire form
- `clickClear()` - Clear all fields
- `verifyFieldsCleared()` - Verify fields are cleared

### Individual Field Methods:
- `fillProjectName(name)`
- `selectAuditResponsibility(value)`
- `selectRiskArea(value)`
- `fillProjectScope(scope)`
- `fillStartDate(date)`
- `fillEndDate(date)`
- `selectModule('pci' | 'soc' | 'tms')`
- `selectCountry(value)`
- `selectBusinessUnit(value)`
- `selectBusinessDepartment(value)`

---

## Notes

⚠️ **Important**: 
- The Create Project button XPath is generic (`//button[@type='button']`). You may need to make it more specific if there are multiple buttons.
- Date format is `dd-mm-yyyy`
- Module selection uses radio buttons (only one can be selected at a time)
- All dropdown values in test data are examples - update with actual values from your application
- Tests do NOT submit the form - they only fill and clear fields as requested

---

## Access Control

**Allowed Roles**:
- InstanceAdmin
- ClientAdmin

**Denied Roles**:
- Guest
- DataManager
- L1User
- L2User
- ClientIT (for TS_004, TS_005)
