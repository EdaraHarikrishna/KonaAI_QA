# ✅ Multi-User Strict Access Control Test

## 🔒 Manual Configuration (In-File)

You can now manually configure permissions directly in the test file (`projectCreate.spec.ts`):

```typescript
/**
 * 🔒 MANUAL PERMISSION CONFIGURATION
 * Define what each user can see/do right here.
 */
const ROLE_PERMISSIONS = {
  'InstanceAdmin': { menu: true, create: true },
  'ClientAdmin':   { menu: true, create: true },
  'DataManager':   { menu: true, create: false },
  'L1User':        { menu: false, create: false },
  'L2User':        { menu: false, create: false },
  'ClientIT':      { menu: true, create: false }
};
```

This gives you full control to verify access logic without touching external files.

---

## 🎯 Test Logic

We validate access at **two levels**:

### 1. Menu Level (Project Management Access)
First, we check if the "Projects" menu is visible.

| User Permission | Menu Visibility | Result |
|-----------------|-----------------|--------|
| **Has Access** | ✅ Visible | **CONTINUE** |
| **Has Access** | ❌ Hidden | **FAIL** ❌ |
| **No Access** | ❌ Hidden | **PASS** ✅ |
| **No Access** | ✅ Visible | **FAIL** ❌ |

---

### 2. Feature Level (Create Project Button)
If user has menu access, we navigate and check the "Create Project" button.

| User Permission | Button Visibility | Result |
|-----------------|-------------------|--------|
| **Has Access** | ✅ Visible | **CONTINUE** (Run Full Test) |
| **Has Access** | ❌ Hidden | **FAIL** ❌ |
| **No Access** | ❌ Hidden | **PASS** ✅ |
| **No Access** | ✅ Visible | **FAIL** ❌ |

---

## 👥 Roles Tested (6 Users)

1. **InstanceAdmin**: Should see Menu ✅ -> Should see Button ✅ -> Create Project ✅
2. **ClientAdmin**: Should see Menu ✅ -> Should see Button ✅ -> Create Project ✅
3. **DataManager**: Should see Menu ✅ -> Button Hidden ❌ -> PASS ✅
4. **L1User**: Menu Hidden ❌ -> PASS ✅
5. **L2User**: Menu Hidden ❌ -> PASS ✅
6. **ClientIT**: Should see Menu ✅ -> Button Hidden ❌ -> PASS ✅

---

## 🚀 How to Run

```bash
npx playwright test projectCreate.spec.ts
```

Tests run in parallel (6 workers).
