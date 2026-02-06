# 🚀 Quick Reference Guide - KonaAI Framework

## 📋 Table of Contents
1. [Running Tests](#running-tests)
2. [API Testing](#api-testing)
3. [Performance Testing](#performance-testing)
4. [Test Data Management](#test-data-management)
5. [Debugging](#debugging)
6. [Environment Configuration](#environment-configuration)
7. [Test Organization](#test-organization)

---

## 🏃 Running Tests

### **Basic Commands**:
```bash
# Run all tests
npx playwright test

# Run specific test file
npx playwright test tests/specs/auth/login.spec.ts

# Run tests in headed mode
npx playwright test --headed

# Run tests in debug mode
npx playwright test --debug

# Run tests with UI mode
npx playwright test --ui
```

### **By Tag**:
```bash
# Run smoke tests only
npx playwright test --grep @smoke

# Run critical tests only
npx playwright test --grep @critical

# Run regression tests
npx playwright test --grep @regression

# Exclude specific tags
npx playwright test --grep-invert @slow
```

### **By Environment**:
```bash
# Development
ENV=dev npx playwright test

# DIT (Default)
npx playwright test

# Staging
ENV=staging npx playwright test

# Production (smoke tests only!)
ENV=prod npx playwright test --grep @smoke
```

---

## 🌐 API Testing

### **Basic Usage**:
```typescript
import { test, expect } from '@fixtures';
import { ApiClient } from '@utils/ApiClient';

test('API test example', async () => {
  const api = new ApiClient('https://api.konaai.com');
  
  // Login
  const response = await api.post('/auth/login', {
    email: 'admin@konaai.com',
    password: 'Admin@123'
  });
  
  expect(response.status).toBe(200);
  expect(response.data).toHaveProperty('token');
  
  // Set auth token
  api.setAuthToken(response.data.token);
  
  // Make authenticated request
  const projects = await api.get('/projects');
  expect(projects.status).toBe(200);
});
```

### **Run API Tests**:
```bash
npx playwright test tests/specs/api/
```

---

## ⚡ Performance Testing

### **Basic Usage**:
```typescript
import { test } from '@fixtures';
import { PerformanceMonitor } from '@utils/PerformanceMonitor';

test('Performance test example', async ({ page }) => {
  const monitor = new PerformanceMonitor();
  
  // Measure page load
  const metrics = await monitor.measurePageLoad(page, '/dashboard');
  
  // Assert performance
  monitor.assertPerformance(metrics, {
    maxLoadTime: 3000,
    maxFCP: 1800,
    maxLCP: 2500,
    maxCLS: 0.1
  });
  
  // Print report
  console.log(monitor.generateReport(metrics));
});
```

### **Run Performance Tests**:
```bash
npx playwright test tests/specs/performance/
```

---

## 📦 Test Data Management

### **Seed Data**:
```typescript
import { TestDataManager } from '@utils/TestDataManager';

test.beforeEach(async () => {
  // Seed database
  await TestDataManager.seedDatabase('users', [
    { email: 'test1@konaai.com', role: 'Admin', status: 'Active' },
    { email: 'test2@konaai.com', role: 'User', status: 'Active' }
  ]);
  
  // Or seed memory cache
  await TestDataManager.seedMemory('testUsers', [
    { id: 1, name: 'Test User 1' },
    { id: 2, name: 'Test User 2' }
  ]);
});
```

### **Use Data in Tests**:
```typescript
test('Use test data', async () => {
  // Get from database
  const users = await TestDataManager.getFromDatabase('users', { 
    role: 'Admin' 
  });
  
  // Get from memory
  const testUsers = TestDataManager.get('testUsers', { id: 1 });
});
```

### **Cleanup**:
```typescript
test.afterEach(async () => {
  // Cleanup all seeded data
  await TestDataManager.cleanup();
  
  // Or cleanup specific entity
  await TestDataManager.cleanupEntity('users');
});
```

---

## 🐛 Debugging

### **Interactive Debugging**:
```typescript
import { TestDebugger } from '@utils/TestDebugger';

test('Debug test', async ({ page }) => {
  const debugger = new TestDebugger();
  
  await page.goto('/login');
  
  // Pause execution
  await debugger.pause(page, 'Before login');
  
  // Inspect element
  await debugger.inspect(page, '[name="email"]');
  
  // Highlight element
  await debugger.highlight(page, 'button[type="submit"]');
  
  // Take screenshot
  await debugger.screenshot(page, 'login-page', 'Before submitting');
  
  // Log page state
  await debugger.logPageState(page);
});
```

### **Built-in Playwright Debugging**:
```bash
# Debug mode (step through)
npx playwright test --debug

# UI mode (interactive)
npx playwright test --ui

# Headed mode (see browser)
npx playwright test --headed

# Slow motion
npx playwright test --headed --slow-mo=1000
```

---

## 🌍 Environment Configuration

### **Get Environment Config**:
```typescript
import { getEnvironment, getUserCredentials } from '@config/environments';

// Get current environment
const env = getEnvironment();
console.log(env.baseURL); // https://konaai-dit.mykonaai.com

// Get user credentials
const adminCreds = getUserCredentials('admin');
await page.fill('[name="email"]', adminCreds.email);
await page.fill('[name="password"]', adminCreds.password);
```

### **Check Feature Flags**:
```typescript
import { isFeatureEnabled } from '@config/environments';

if (isFeatureEnabled('selfHealing')) {
  // Self-healing is enabled
}

if (isFeatureEnabled('apiTesting')) {
  // API testing is enabled
}
```

### **Available Environments**:
- `dev` - Development
- `dit` - Development Integration Testing (default)
- `staging` - Staging
- `prod` - Production

---

## 🏷️ Test Organization

### **Use Tags**:
```typescript
import { Tags } from '@utils/testConfig';

test.describe(Tags.SMOKE, () => {
  test('Critical login flow', async ({ page }) => {
    // This test is tagged as @smoke
  });
});

test.describe(Tags.CRITICAL, () => {
  test('Payment processing', async ({ page }) => {
    // This test is tagged as @critical
  });
});
```

### **Set Timeouts**:
```typescript
import { TestTimeouts } from '@utils/testConfig';

test('Quick test', async ({ page }) => {
  test.setTimeout(TestTimeouts.QUICK); // 30 seconds
  // Test code...
});

test('Long test', async ({ page }) => {
  test.setTimeout(TestTimeouts.EXTENDED); // 120 seconds
  // Test code...
});
```

---

## 🎯 Test Prioritization

### **Automatic Prioritization**:
```typescript
import { TestPrioritizer } from '@utils/TestPrioritizer';

const prioritizer = new TestPrioritizer();

// Automatically records test results
test.afterEach(async ({}, testInfo) => {
  prioritizer.recordResult(
    testInfo,
    testInfo.status === 'passed' ? 'passed' : 'failed',
    testInfo.duration
  );
});

// Generate report
console.log(prioritizer.generateReport());
```

---

## 📸 Screenshots & Videos

### **Automatic (on failure)**:
```typescript
// Already configured in playwright.config.ts
// Screenshots and videos are automatically captured on failure
```

### **Manual**:
```typescript
test('Take screenshot', async ({ page }) => {
  await page.screenshot({ path: 'screenshot.png' });
  
  // Full page
  await page.screenshot({ path: 'full-page.png', fullPage: true });
  
  // Specific element
  await page.locator('.header').screenshot({ path: 'header.png' });
});
```

---

## 🔒 Security

### **Log Sanitization**:
```typescript
import { LogSanitizer } from '@utils/LogSanitizer';

// Sanitize sensitive data
const safe = LogSanitizer.sanitize("password=secret123");
// Output: "password=***"

// Sanitize any value
const safeData = LogSanitizer.sanitizeValue(userData);
```

---

## 📊 Reporting

### **View Reports**:
```bash
# HTML report
npx playwright show-report

# Generate custom reports
npm run report:healing
npm run report:flakiness
```

---

## 💡 VS Code Snippets

Type these in VS Code:
- `pwtest` → New Playwright test
- `pwpage` → New Page Object
- `pwheal` → Self-healing action
- `pwvisual` → Visual check
- `pwa11y` → Accessibility check
- `pwmock` → Network mock

---

## 🆘 Troubleshooting

### **Tests Failing?**
1. Check environment: `ENV=dit npx playwright test`
2. Run in headed mode: `npx playwright test --headed`
3. Use debug mode: `npx playwright test --debug`
4. Check logs: `tests/logs/`

### **Slow Tests?**
1. Run performance tests: `npx playwright test tests/specs/performance/`
2. Check test prioritization report
3. Use test sharding: `npx playwright test --shard=1/4`

### **Flaky Tests?**
1. Check flakiness report: `npm run report:flakiness`
2. Enable self-healing: Already enabled
3. Use test prioritization to identify flaky tests

---

## 📚 More Resources

- [Playwright Documentation](https://playwright.dev)
- [Framework Analysis](./FRAMEWORK_ANALYSIS.md)
- [Advanced Features Roadmap](./ADVANCED_FEATURES_ROADMAP.md)
- [Implementation Report](./FINAL_IMPLEMENTATION_REPORT.md)

---

**Happy Testing!** 🚀
