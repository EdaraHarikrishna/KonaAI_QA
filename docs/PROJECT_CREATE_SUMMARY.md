# Project Create Test Suite - Summary

## ✅ Files Created

### 1. **Locator File**
📁 `tests/locators/projectManagement/projectCreate.yml`
- Contains all XPaths for Project Create functionality
- Organized by: navigation, buttons, popup, fields, dropdowns, modules

### 2. **Page Object**
📁 `tests/pages/ProjectManagement/ProjectCreatePage.ts`
- Comprehensive Page Object with 20+ methods
- Methods for each field interaction
- Validation methods for popup and field verification
- Complete form fill method

### 3. **Test Specification**
📁 `tests/specs/projectManagement/projectCreate.spec.ts`
- **3 Test Cases**: TS_004, TS_005, TS_006
- Tests cover: field verification, individual validation, menu accessibility
- Uses test.step() for clear test organization
- Does NOT submit form (only fills and clears as requested)

### 4. **Test Data**
📁 `tests/data/projectTestData.json`
- Valid project data template
- Dropdown options reference
- Invalid data scenarios for future tests

### 5. **Access Matrix**
📁 `tests/data/accessMatrix.json` (Updated)
- Added TS_004, TS_005, TS_006
- Defined allowed/denied roles for each test

### 6. **Documentation**
📁 `tests/specs/projectManagement/README_PROJECT_CREATE.md`
- Complete test documentation
- XPath reference
- Running instructions
- Page Object method reference

---

## 🎯 Test Cases

### TS_004: Form Fields Verification
- Verifies all fields are present
- Fills complete form
- Clears all fields
- Validates clearing worked

### TS_005: Individual Field Validation
- Tests each field separately
- Validates each dropdown
- Tests all 3 module radio buttons
- Clears and verifies

### TS_006: Menu Accessibility
- Verifies Projects menu is visible
- Verifies Create button is enabled

---

## 📋 All XPaths (Stored in YAML)

### Navigation
- Projects Menu: `//span[normalize-space()='Projects']`
- Organisation Menu: `//span[normalize-space()='Organisation']`

### Form Fields
- Project Name: `//input[@id='projectName']`
- Audit Responsibility: `//select[@id='auditResponsibility']`
- Risk Area: `//select[@id='riskArea']`
- Project Scope: `//textarea[@id='projectScope']`
- Start Date: `//input[@id='startDate']`
- End Date: `//input[@id='endDate']`

### Modules (Radio Buttons)
- PCI: `//input[@id='pci']`
- SOC: `//input[@id='soc']`
- TMS: `//input[@id='tms']`

### Dropdowns
- Country: `//select[@id='country']`
- Business Unit: `//select[@id='businessUnit']`
- Business Department: `//select[@id='businessDepartment']`

### Buttons
- Create Project: `//button[@type='button']`
- Clear: `//button[normalize-space()='Clear']`

### Popup
- Title: `//h2[normalize-space()='Create Project']`

---

## 🚀 How to Run (When Ready)

```bash
# Run all project create tests
npx playwright test projectCreate --headed

# Run specific test
npx playwright test --grep "TS_004"
npx playwright test --grep "TS_005"
npx playwright test --grep "TS_006"

# Run with specific browser
npx playwright test projectCreate --project="Google Chrome"
```

---

## ⚠️ Important Notes

1. **No Form Submission**: Tests fill and clear fields but do NOT submit (as requested)
2. **Date Format**: dd-mm-yyyy
3. **Module Selection**: Radio buttons (only one at a time)
4. **Dropdown Values**: Update test data with actual values from your app
5. **Create Button XPath**: May need to be more specific if multiple buttons exist

---

## 🔄 Next Steps (Optional)

1. Update dropdown values in `projectTestData.json` with actual values
2. Add validation tests for required fields
3. Add negative test cases (invalid data)
4. Add form submission tests when ready
5. Add tests for error messages

---

## 📊 Test Coverage

✅ Menu Navigation
✅ Popup Verification
✅ All Field Presence
✅ Field Filling
✅ Dropdown Selection
✅ Radio Button Selection
✅ Date Input
✅ Clear Functionality
✅ Field Clearing Verification

**Ready to run manually!** 🎉
