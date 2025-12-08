# ✅ accessMatrix.json - ACTIVELY USED

## 📊 Usage Analysis

### ✅ **Status: ACTIVELY USED**

The file `tests/data/accessMatrix.json` is **actively used** in the framework.

---

## 📁 Where It's Used

### 1. **AccessControl.ts** (Core)
**File**: `tests/core/AccessControl.ts`

**Usage**:
```typescript
import accessMatrix from '../data/accessMatrix.json';

// Used to get access definitions
return accessMatrix[testId] as AccessDefinition;
```

**Purpose**: 
- Defines access control rules
- Maps test IDs to access permissions
- Determines which roles can access which features

---

### 2. **accessControl.spec.ts** (Test)
**File**: `tests/specs/crossRole/accessControl.spec.ts`

**Usage**:
```typescript
import accessMatrix from '../../data/accessMatrix.json';

// Used to generate test cases
const testCases = Object.keys(accessMatrix);
```

**Purpose**:
- Generates access control tests
- Iterates through all access rules
- Tests each role's permissions

---

## 🎯 What It Contains

The `accessMatrix.json` file contains:
- **Test IDs** (TS_001, TS_002, etc.)
- **Descriptions** (what the test checks)
- **Allowed Roles** (which roles have access)
- **Access Rules** (permission matrix)

### Example Structure:
```json
{
  "TS_001": {
    "description": "Access to Project Management Summary",
    "allowedRoles": ["InstanceAdmin", "ClientAdmin", "DataManager"]
  },
  "TS_002": {
    "description": "Access to Admin Dashboard",
    "allowedRoles": ["InstanceAdmin"]
  }
}
```

---

## ✅ Verdict

**DO NOT DELETE** - This file is essential for:
1. ✅ Access control logic
2. ✅ Cross-role testing
3. ✅ Permission management
4. ✅ Test case generation

---

## 📊 Summary

| File | Status | Used By | Purpose |
|------|--------|---------|---------|
| `accessMatrix.json` | ✅ **ACTIVE** | 2 files | Access control rules |

**This file is critical to the framework!** 🔒✨
