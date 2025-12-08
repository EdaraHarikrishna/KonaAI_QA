# ✅ AUTO_HEAL Quick Reference

## 🎯 What is AUTO_HEAL?

AUTO_HEAL automatically updates YAML files when XPaths change.

---

## 🚀 Quick Enable (3 Steps)

### 1. Create `.env` file in project root
```bash
cp .env.example .env
```

### 2. Edit `.env` file
```env
AUTO_HEAL=true
```

### 3. Run tests
```bash
npx playwright test
```

**Done! YAML files will auto-update when XPaths break.** ✅

---

## 📝 Alternative Methods

### Method 1: .env File (Recommended)
```env
# .env file
AUTO_HEAL=true
```

### Method 2: PowerShell
```powershell
$env:AUTO_HEAL="true"
npx playwright test
```

### Method 3: npm script
```bash
npm run test:heal
```

---

## 📁 File Locations

```
enterprise-automation/
├── .env                    ← Create this (set AUTO_HEAL=true)
├── .env.example            ← Template (already exists)
├── package.json            ← Has npm run test:heal
└── tests/
    ├── utils/
    │   └── env.util.ts     ← Defines Env.AUTO_HEAL
    └── core/
        └── SelfHealingEngine.ts  ← Uses Env.AUTO_HEAL
```

---

## ✅ Verify It's Working

Run a test and look for:
```
✅ Auto-healing enabled - Updating YAML file...
📦 Backup created: loginPage.backup_123.yml
✅ Updated loginPage.yml -> fields.username
```

If you see:
```
⚠️ Auto-healing disabled. Set AUTO_HEAL=true to auto-update YAML files.
```

Then AUTO_HEAL is NOT enabled.

---

## 🎯 Summary

| What | Where | Value |
|------|-------|-------|
| Create | `.env` file | `AUTO_HEAL=true` |
| Or use | PowerShell | `$env:AUTO_HEAL="true"` |
| Or run | npm | `npm run test:heal` |

**That's it!** 🚀
