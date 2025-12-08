# Test ID Management Strategy

## Overview
Instead of using `const TEST_ID` in every test file, we use Playwright's built-in annotation feature to tag tests with their IDs.

## Benefits
✅ **Scalable**: No need to declare constants for 1000+ tests
✅ **Clean**: Test IDs are inline with the test
✅ **Reportable**: Test IDs appear in HTML reports and can be filtered
✅ **Traceable**: Easy to map test results back to test IDs

## Usage Pattern

### In Test Files
```typescript
test('Test description', async ({ auth }) => {
    // Add test ID as annotation
    test.info().annotations.push({ type: 'test_id', description: 'TS_001' });
    
    // Your test code here...
});
```

### Test ID Format
- Use format: `TS_XXX` where XXX is a 3-digit number
- Examples: `TS_001`, `TS_002`, `TS_003`, ... `TS_999`

### Access Matrix Mapping
The `accessMatrix.json` file maps test IDs to role permissions:

```json
{
  "TS_001": {
    "description": "Project Management Summary Access",
    "allowedRoles": ["InstanceAdmin", "ClientAdmin", "ClientIT"],
    "deniedRoles": ["Guest", "DataManager", "L1User", "L2User"]
  }
}
```

## Filtering Tests by ID
You can filter tests by annotation in Playwright:

```bash
# Run specific test ID
npx playwright test --grep "@test_id=TS_001"

# Run multiple test IDs
npx playwright test --grep "@test_id=(TS_001|TS_002)"
```

## Viewing Test IDs in Reports
Test IDs will appear in:
- HTML reports under "Annotations"
- JSON reports in the `annotations` array
- Console output when using verbose mode

## Example Test Files
- `projectManagementSummary.spec.ts` → TS_001
- `adminCreates_managerApproves.spec.ts` → TS_002
- `projectManagementDateRange.spec.ts` → TS_003
