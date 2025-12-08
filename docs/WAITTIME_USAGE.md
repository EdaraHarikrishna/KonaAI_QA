# Wait Time Utility - Professional Names

## Overview
Centralized wait time constants with professional, web application-related names to avoid hardcoded timeout values.

## Import
```typescript
import { WaitTime, wait } from '../utils/waitTime.util';
```

## Available Wait Times

| Constant | Value | Professional Use Case |
|----------|-------|----------------------|
| `WaitTime.animation` | 500ms | CSS animations, transitions, hover effects |
| `WaitTime.interaction` | 1000ms | Button clicks, form submissions, user interactions |
| `WaitTime.validation` | 1500ms | Form field validation, inline feedback, error messages |
| `WaitTime.navigation` | 2000ms | Page navigation, route changes, URL updates |
| `WaitTime.apiResponse` | 3000ms | API calls, AJAX requests, data fetching |
| `WaitTime.pageLoad` | 6000ms | Complex page rendering, data processing, grid loading |
| `WaitTime.heavyOperation` | 10000ms | File uploads, large data sets, report generation |
| `WaitTime.authentication` | 15000ms | Login, logout, session initialization, SSO |
| `WaitTime.testTimeout` | 30000ms | Test execution timeout, maximum wait scenarios |

## Usage Examples

### 1. Animation & Transitions
```typescript
// Wait for CSS animation to complete
await page.locator('.modal').waitFor({ 
  state: 'visible', 
  timeout: WaitTime.animation 
});

// Wait for fade-in effect
await wait(WaitTime.animation);
```

### 2. User Interactions
```typescript
// Wait for button click response
await page.locator('//button').click();
await wait(WaitTime.interaction);

// Wait for dropdown to open
await page.locator('select').waitFor({ 
  timeout: WaitTime.interaction 
});
```

### 3. Form Validation
```typescript
// Wait for validation message
await page.locator('.error-message').waitFor({ 
  state: 'visible', 
  timeout: WaitTime.validation 
});

// Wait for field validation
await expect(page.locator('.field-error')).toBeVisible({ 
  timeout: WaitTime.validation 
});
```

### 4. Page Navigation
```typescript
// Wait for page to navigate
await page.goto('/dashboard');
await page.waitForLoadState('networkidle', { 
  timeout: WaitTime.navigation 
});

// Wait for route change
await page.waitForURL('**/projects', { 
  timeout: WaitTime.navigation 
});
```

### 5. API Responses
```typescript
// Wait for API data to load
await page.locator('.data-grid').waitFor({ 
  state: 'visible', 
  timeout: WaitTime.apiResponse 
});

// Wait for AJAX call completion
await expect(page.locator('.loading-spinner')).toBeHidden({ 
  timeout: WaitTime.apiResponse 
});
```

### 6. Page Load
```typescript
// Wait for complex page rendering
await page.locator('//h1[@class="main-heading"]').waitFor({ 
  state: 'visible', 
  timeout: WaitTime.pageLoad 
});

// Wait for data grid to populate
await page.locator('.ag-grid-loaded').waitFor({ 
  timeout: WaitTime.pageLoad 
});
```

### 7. Heavy Operations
```typescript
// Wait for file upload
await page.locator('.upload-complete').waitFor({ 
  timeout: WaitTime.heavyOperation 
});

// Wait for report generation
await expect(page.locator('.report-ready')).toBeVisible({ 
  timeout: WaitTime.heavyOperation 
});
```

### 8. Authentication
```typescript
// Wait for login to complete
await loginPage.verifyLoginSuccess();
await page.locator('//span[@class="user-name"]').waitFor({ 
  state: 'visible', 
  timeout: WaitTime.authentication 
});

// Wait for session initialization
await wait(WaitTime.authentication);
```

### 9. Test Configuration
```typescript
// playwright.config.ts
export default defineConfig({
  timeout: WaitTime.testTimeout,
  expect: {
    timeout: WaitTime.apiResponse,
  },
  use: {
    launchOptions: {
      slowMo: WaitTime.interaction,
    }
  }
});
```

## Real-World Scenarios

### Login Flow
```typescript
async login(username: string, password: string) {
  await this.fill(this.locators.username, username, 'Username');
  await this.fill(this.locators.password, password, 'Password');
  await this.click(this.locators.loginButton, 'Login');
  
  // Wait for authentication
  await this.page.locator('//span[@class="user-name"]').waitFor({ 
    state: 'visible', 
    timeout: WaitTime.authentication 
  });
}
```

### Form Submission
```typescript
async submitForm() {
  await this.click(this.locators.submitButton, 'Submit');
  
  // Wait for validation
  await wait(WaitTime.validation);
  
  // Wait for API response
  await this.page.locator('.success-message').waitFor({ 
    timeout: WaitTime.apiResponse 
  });
}
```

### Data Grid Loading
```typescript
async loadDataGrid() {
  await this.click(this.locators.loadButton, 'Load Data');
  
  // Wait for page load
  await this.page.locator('.grid-loaded').waitFor({ 
    timeout: WaitTime.pageLoad 
  });
}
```

## Guidelines

### ✅ DO
- Use `WaitTime.animation` for UI effects
- Use `WaitTime.interaction` for user actions
- Use `WaitTime.validation` for form feedback
- Use `WaitTime.navigation` for page changes
- Use `WaitTime.apiResponse` for backend calls
- Use `WaitTime.pageLoad` for complex rendering
- Use `WaitTime.heavyOperation` for file/data processing
- Use `WaitTime.authentication` for login/session
- Use `WaitTime.testTimeout` for test-level timeouts

### ❌ DON'T
- Don't use hardcoded values like `5000`, `10000`
- Don't create custom timeouts without good reason
- Don't use `heavyOperation` for simple tasks
- Don't use `animation` for API calls

## Migration Guide

### Before (Hardcoded)
```typescript
await page.waitForTimeout(5000);
await element.waitFor({ timeout: 10000 });
await page.goto('/login', { timeout: 15000 });
```

### After (Professional Names)
```typescript
await wait(WaitTime.apiResponse);
await element.waitFor({ timeout: WaitTime.pageLoad });
await page.goto('/login', { timeout: WaitTime.authentication });
```

## Benefits

✅ **Professional**: Industry-standard naming conventions
✅ **Self-Documenting**: Names explain the purpose
✅ **Maintainable**: Change once, apply everywhere
✅ **Type-Safe**: Full TypeScript support
✅ **Consistent**: Same timeouts across framework

## Files Updated

- ✅ `tests/utils/waitTime.util.ts` - Professional names
- ✅ `tests/core/BasePage.ts` - Import added
- ✅ `tests/pages/LoginPage.ts` - Using `WaitTime.pageLoad`
- ✅ `playwright.config.ts` - Using professional names

## Quick Reference

```typescript
// Animations & Effects
WaitTime.animation        // 500ms

// User Actions
WaitTime.interaction      // 1000ms

// Form Feedback
WaitTime.validation       // 1500ms

// Page Changes
WaitTime.navigation       // 2000ms

// Backend Calls
WaitTime.apiResponse      // 3000ms

// Complex Rendering
WaitTime.pageLoad         // 6000ms

// Heavy Processing
WaitTime.heavyOperation   // 10000ms

// Auth & Session
WaitTime.authentication   // 15000ms

// Test Timeout
WaitTime.testTimeout      // 30000ms
```
