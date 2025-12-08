# 🔒 Scalable Access Control - Module-Based Permissions

## ❌ Problem with Current Approach

### Per-Test-Case Permissions (Not Scalable)
```json
{
  "TS_001": { "allowedRoles": [...], "deniedRoles": [...] },
  "TS_002": { "allowedRoles": [...], "deniedRoles": [...] },
  "TS_003": { "allowedRoles": [...], "deniedRoles": [...] },
  ...
  "TS_5000": { "allowedRoles": [...], "deniedRoles": [...] }
}
```

**Problems**:
- ❌ 5000+ test cases = 5000+ permission entries
- ❌ Hard to maintain
- ❌ Difficult to modify
- ❌ Repetitive
- ❌ Error-prone

---

## ✅ Solution: Module-Based Permissions

### Define Permissions by Module/Feature

Instead of defining permissions for each test case, define them at the **module level**.

---

## 📊 New Approach

### 1. **Module Permissions** (Scalable)

**File**: `tests/core/ModulePermissions.ts`

```typescript
export const modulePermissions = {
  // Project Management Module
  "ProjectManagement": {
    allowedRoles: ["InstanceAdmin", "ClientAdmin", "ClientIT"],
    deniedRoles: ["Guest", "DataManager", "L1User", "L2User"]
  },

  // Project Create Sub-Module
  "ProjectManagement.Create": {
    allowedRoles: ["InstanceAdmin", "ClientAdmin"],
    deniedRoles: ["Guest", "DataManager", "L1User", "L2User", "ClientIT"]
  },

  // Admin Module
  "Admin": {
    allowedRoles: ["InstanceAdmin", "ClientIT"],
    deniedRoles: ["Guest", "DataManager", "L1User", "L2User", "ClientAdmin"]
  }
};
```

**Benefits**:
- ✅ Define once per module
- ✅ All tests in module inherit permissions
- ✅ Easy to maintain
- ✅ Easy to modify
- ✅ Scalable to 5000+ tests

---

### 2. **Use in Spec Files**

**File**: `tests/specs/projectManagement/projectCreate.spec.ts`

```typescript
import { hasModuleAccess } from '../../core/ModulePermissions';

// Define module for entire spec file
const MODULE = 'ProjectManagement.Create';

test.describe('Project Create Tests', () => {
  
  // Check access before each test
  test.beforeEach(async ({ }, testInfo) => {
    const role = testInfo.project.name;
    
    // Skip if role doesn't have access to this module
    if (!hasModuleAccess(MODULE, role)) {
      test.skip();
    }
  });

  // All tests inherit module permissions
  test('TS_004: Test 1', async ({ auth }) => {
    // Test code
  });

  test('TS_005: Test 2', async ({ auth }) => {
    // Test code
  });

  // ... 1000 more tests - all use same module permission
});
```

---

## 📊 Comparison

### Old Approach (Per Test Case)
```
5000 tests = 5000 permission entries
```

**accessMatrix.json**:
```json
{
  "TS_001": { "allowedRoles": [...] },
  "TS_002": { "allowedRoles": [...] },
  ...
  "TS_5000": { "allowedRoles": [...] }
}
```

### New Approach (Module Based)
```
5000 tests = ~20 module entries
```

**ModulePermissions.ts**:
```typescript
{
  "ProjectManagement": { "allowedRoles": [...] },
  "ProjectManagement.Create": { "allowedRoles": [...] },
  "Admin": { "allowedRoles": [...] },
  ...
  // Only ~20 modules for entire application
}
```

---

## 🎯 Module Hierarchy

### Example Structure
```
ProjectManagement (Parent Module)
├── ProjectManagement.Create (Sub-Module)
├── ProjectManagement.View (Sub-Module)
├── ProjectManagement.Edit (Sub-Module)
└── ProjectManagement.Delete (Sub-Module)

Admin (Parent Module)
├── Admin.UserManagement (Sub-Module)
├── Admin.Settings (Sub-Module)
└── Admin.Reports (Sub-Module)
```

### Permission Inheritance
- Tests in `ProjectManagement.Create` inherit from `ProjectManagement.Create`
- If not defined, can fall back to parent `ProjectManagement`
- Flexible and scalable

---

## 📝 How to Use

### Step 1: Define Module Permissions

**File**: `tests/core/ModulePermissions.ts`

```typescript
export const modulePermissions = {
  "YourModule": {
    module: "YourModule",
    description: "Your module description",
    allowedRoles: ["InstanceAdmin", "ClientAdmin"],
    deniedRoles: ["Guest"]
  }
};
```

### Step 2: Use in Spec File

**File**: `tests/specs/yourModule/yourTests.spec.ts`

```typescript
import { hasModuleAccess } from '../../core/ModulePermissions';

const MODULE = 'YourModule';

test.describe('Your Tests', () => {
  test.beforeEach(async ({ }, testInfo) => {
    const role = testInfo.project.name;
    if (!hasModuleAccess(MODULE, role)) {
      test.skip();
    }
  });

  test('Test 1', async ({ auth }) => {
    // All tests use MODULE permission
  });

  test('Test 2', async ({ auth }) => {
    // All tests use MODULE permission
  });

  // ... 1000 more tests
});
```

---

## ✅ Benefits

### 1. Scalability
- ✅ 5000 tests = ~20 module entries
- ✅ Easy to add new tests
- ✅ No per-test configuration

### 2. Maintainability
- ✅ Update once, affects all tests in module
- ✅ Clear structure
- ✅ Easy to understand

### 3. Flexibility
- ✅ Module hierarchy
- ✅ Sub-modules for granular control
- ✅ Override at test level if needed

### 4. Performance
- ✅ Faster to check permissions
- ✅ Less data to load
- ✅ Better performance

---

## 🔄 Migration Path

### Phase 1: Keep Both (Transition)
- Keep `accessMatrix.json` for existing tests
- Use `ModulePermissions.ts` for new tests
- Gradually migrate

### Phase 2: Migrate (Recommended)
- Move all tests to module-based
- Delete `accessMatrix.json`
- Clean architecture

### Phase 3: Enhance
- Add role hierarchy
- Add permission inheritance
- Add dynamic permissions

---

## 📊 Example: 5000 Tests

### Old Approach
```json
// accessMatrix.json (5000 entries)
{
  "TS_0001": { "allowedRoles": ["InstanceAdmin", "ClientAdmin"] },
  "TS_0002": { "allowedRoles": ["InstanceAdmin", "ClientAdmin"] },
  "TS_0003": { "allowedRoles": ["InstanceAdmin", "ClientAdmin"] },
  ...
  "TS_5000": { "allowedRoles": ["InstanceAdmin", "ClientAdmin"] }
}
```

### New Approach
```typescript
// ModulePermissions.ts (20 entries)
{
  "ProjectManagement.Create": {
    allowedRoles: ["InstanceAdmin", "ClientAdmin"]
  }
  // All 5000 tests in this module use this permission
}
```

---

## 🎉 Summary

| Aspect | Old (Per Test) | New (Module) |
|--------|---------------|--------------|
| Entries for 5000 tests | 5000 | ~20 |
| Maintenance | Hard | Easy |
| Scalability | Poor | Excellent |
| Flexibility | Low | High |
| Performance | Slow | Fast |

**Module-based permissions are the scalable solution for 5000+ tests!** 🚀
