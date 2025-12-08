# Automatic Wait Times Between Steps

## Overview
The framework now includes **automatic wait times** between each user interaction to ensure stability and allow the application to process each action.

## How It Works

### BasePage Automatic Waits

All interactions through `BasePage` now include automatic waits:

#### 1. **After Click Actions**
- **Wait Time**: `WaitTime.interaction` (1000ms)
- **Purpose**: Allow button clicks, navigation, and UI updates to process
- **Applied After**: Every `click()` operation

```typescript
async click(locator, description) {
  await loc.click();
  await this.page.waitForTimeout(WaitTime.interaction); // 1000ms wait
}
```

#### 2. **After Fill Actions**
- **Wait Time**: `WaitTime.validation` (1500ms)
- **Purpose**: Allow form validation, inline feedback, and field processing
- **Applied After**: Every `fill()` operation

```typescript
async fill(locator, value, description) {
  await loc.clear();
  await loc.fill(value);
  await this.page.waitForTimeout(WaitTime.validation); // 1500ms wait
}
```

## Login Process with Waits

### Step-by-Step Flow

```typescript
async login(username: string, password: string) {
  // Step 1: Enter Email
  await this.fill(emailField, username, 'Email Field');
  // ⏱️ Automatic wait: 1500ms (validation)
  
  // Step 2: Enter Password
  await this.fill(passwordField, password, 'Password Field');
  // ⏱️ Automatic wait: 1500ms (validation)
  
  // Step 3: Click Sign In
  await this.click(signInButton, 'Sign In Button');
  // ⏱️ Automatic wait: 1000ms (interaction)
}
```

### Total Wait Time in Login
- Email field: **1500ms**
- Password field: **1500ms**
- Sign In button: **1000ms**
- **Total**: **4000ms** (4 seconds) of automatic waits

## Project Form with Waits

### Complete Form Fill Process

```typescript
async fillCompleteProjectForm(data) {
  // Step 1: Project Name
  await this.fillProjectName(data.projectName);
  // ⏱️ Wait: 1500ms
  
  // Step 2: Audit Responsibility
  await this.selectAuditResponsibility(data.auditResponsibility);
  // ⏱️ Wait: 1000ms
  
  // Step 3: Risk Area
  await this.selectRiskArea(data.riskArea);
  // ⏱️ Wait: 1000ms
  
  // Step 4: Project Scope
  await this.fillProjectScope(data.projectScope);
  // ⏱️ Wait: 1500ms
  
  // Step 5: Start Date
  await this.fillStartDate(data.startDate);
  // ⏱️ Wait: 1500ms
  
  // Step 6: End Date
  await this.fillEndDate(data.endDate);
  // ⏱️ Wait: 1500ms
  
  // Step 7: Module Selection
  await this.selectModule(data.module);
  // ⏱️ Wait: 1000ms
  
  // Step 8: Country
  await this.selectCountry(data.country);
  // ⏱️ Wait: 1000ms
  
  // Step 9: Business Unit
  await this.selectBusinessUnit(data.businessUnit);
  // ⏱️ Wait: 1000ms
  
  // Step 10: Business Department
  await this.selectBusinessDepartment(data.businessDepartment);
  // ⏱️ Wait: 1000ms
}
```

### Total Wait Time in Project Form
- Text fields (4): **6000ms** (4 × 1500ms)
- Dropdowns/Selections (6): **6000ms** (6 × 1000ms)
- **Total**: **12000ms** (12 seconds) of automatic waits

## Benefits

### ✅ Stability
- Prevents race conditions
- Allows UI to update between actions
- Gives time for validation to run

### ✅ Reliability
- Reduces flaky tests
- Handles slow network responses
- Accommodates varying application speeds

### ✅ Visibility
- Easier to follow in headed mode
- Better for debugging
- Clearer video recordings

### ✅ Automatic
- No manual wait() calls needed
- Consistent across all tests
- Centrally managed

## Logging

Each step is logged with detailed information:

```
[INFO]: Starting login process...
[INFO]: Step 1: Entering email address
[INFO]: Attempting to fill Email Field with "user@example.com"
[INFO]: Successfully filled Email Field
[INFO]: Step 2: Entering password
[INFO]: Attempting to fill Password Field with "********"
[INFO]: Successfully filled Password Field
[INFO]: Step 3: Clicking Sign In button
[INFO]: Attempting to click: Sign In Button
[INFO]: Successfully clicked: Sign In Button
[INFO]: Login process completed, waiting for authentication...
```

## Configuration

Wait times are defined in `tests/utils/waitTime.util.ts`:

```typescript
export const WaitTime = {
  interaction: 1000,    // After clicks
  validation: 1500,     // After fills
  // ... other wait times
};
```

## Customization

If you need different wait times for specific scenarios:

```typescript
// Override for specific case
async fillWithCustomWait(locator, value) {
  await this.fill(locator, value, 'Field');
  // Additional custom wait if needed
  await this.page.waitForTimeout(WaitTime.apiResponse);
}
```

## Files Updated

- ✅ `tests/core/BasePage.ts` - Automatic waits in click() and fill()
- ✅ `tests/pages/LoginPage.ts` - Step-by-step logging
- ✅ `tests/pages/ProjectManagement/ProjectCreatePage.ts` - Detailed step logging

## Summary

🎯 **Every interaction now has automatic wait times**
- Click → Wait 1000ms
- Fill → Wait 1500ms
- Logged at each step
- Consistent across framework
- No manual waits needed

This ensures stable, reliable test execution! 🚀
