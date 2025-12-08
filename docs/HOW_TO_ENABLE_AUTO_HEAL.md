# 🔧 How to Enable AUTO_HEAL - Complete Guide

## 📍 Where is AUTO_HEAL?

AUTO_HEAL is configured in **3 places**:

### 1. **Environment Variable** (Recommended)
Set in your terminal or `.env` file

### 2. **Env Utility** (`tests/utils/env.util.ts`)
Reads the environment variable

### 3. **SelfHealingEngine** (`tests/core/SelfHealingEngine.ts`)
Uses `Env.AUTO_HEAL` to enable/disable auto-updates

---

## 🚀 How to Enable AUTO_HEAL

### Method 1: Using .env File (Recommended)

#### Step 1: Create `.env` file
```bash
# In project root directory
# Copy from .env.example
cp .env.example .env
```

#### Step 2: Edit `.env` file
```env
# .env file
AUTO_HEAL=true
```

#### Step 3: Run tests
```bash
npx playwright test
```

---

### Method 2: Using Terminal (Temporary)

#### Windows PowerShell
```powershell
# Set for current session
$env:AUTO_HEAL="true"

# Run tests
npx playwright test

# Or in one line
$env:AUTO_HEAL="true"; npx playwright test
```

#### Windows CMD
```cmd
set AUTO_HEAL=true
npx playwright test
```

#### Linux/Mac
```bash
export AUTO_HEAL=true
npx playwright test

# Or in one line
AUTO_HEAL=true npx playwright test
```

---

### Method 3: Using package.json Scripts

#### Add to `package.json`:
```json
{
  "scripts": {
    "test": "npx playwright test",
    "test:heal": "cross-env AUTO_HEAL=true npx playwright test",
    "test:no-heal": "cross-env AUTO_HEAL=false npx playwright test"
  }
}
```

#### Install cross-env:
```bash
npm install --save-dev cross-env
```

#### Run:
```bash
# With auto-healing
npm run test:heal

# Without auto-healing
npm run test:no-heal
```

---

## 📁 File Locations

### 1. **`.env.example`** (Template)
```
enterprise-automation/
└── .env.example  ← Template file (committed to git)
```

### 2. **`.env`** (Your config)
```
enterprise-automation/
└── .env  ← Your actual config (NOT in git)
```

### 3. **`env.util.ts`** (Reads config)
```
tests/
└── utils/
    └── env.util.ts  ← Defines Env.AUTO_HEAL
```

### 4. **`SelfHealingEngine.ts`** (Uses config)
```
tests/
└── core/
    └── SelfHealingEngine.ts  ← Uses Env.AUTO_HEAL
```

---

## ✅ Verify AUTO_HEAL is Working

### Check 1: Add console log in test
```typescript
console.log('AUTO_HEAL:', Env.AUTO_HEAL);
```

### Check 2: Run test and check logs
```bash
npx playwright test --headed
```

Look for:
```
✅ Auto-healing enabled - Updating YAML file...
```

Or:
```
⚠️ Auto-healing disabled. Set AUTO_HEAL=true to auto-update YAML files.
```

---

## 📝 Complete .env File Example

Create `.env` in project root:

```env
# Environment Configuration
ENV=qa

# Base URL
BASE_URL=https://konaai-dev.mykonaai.com

# Browser Configuration
HEADLESS=false
SLOW_MO=1000

# 🔧 Self-Healing - Set to true to enable auto YAML updates
AUTO_HEAL=true

# Test Timeout
TIMEOUT=30000

# CI/CD
CI=false
```

---

## 🎯 Quick Start

### 1. Create `.env` file
```bash
# Copy template
cp .env.example .env
```

### 2. Edit `.env`
```env
AUTO_HEAL=true
```

### 3. Run tests
```bash
npx playwright test
```

### 4. Watch it work!
```
🔧 Self-Healing triggered for: //input[@id='oldEmail']
✅ Found alternative: //input[@id='newEmail']
✅ Auto-healing enabled - Updating YAML file...
📦 Backup created: loginPage.backup_1234567890.yml
✅ Updated loginPage.yml -> fields.username
   Old: //input[@id='oldEmail']
   New: //input[@id='newEmail']
✅ Test PASSED!
```

---

## 🔍 Troubleshooting

### AUTO_HEAL not working?

#### Check 1: Is .env file in root?
```
enterprise-automation/
├── .env  ← Should be here
├── package.json
└── playwright.config.ts
```

#### Check 2: Is AUTO_HEAL=true (not "true")?
```env
# ✅ Correct
AUTO_HEAL=true

# ❌ Wrong
AUTO_HEAL="true"
```

#### Check 3: Restart terminal
After creating `.env`, restart your terminal or reload environment.

#### Check 4: Check logs
Look for this message:
```
⚠️ Auto-healing disabled. Set AUTO_HEAL=true to auto-update YAML files.
```

If you see this, AUTO_HEAL is not enabled.

---

## 📊 Summary

| Method | File | Command |
|--------|------|---------|
| .env file | `.env` | `AUTO_HEAL=true` |
| PowerShell | Terminal | `$env:AUTO_HEAL="true"` |
| CMD | Terminal | `set AUTO_HEAL=true` |
| Linux/Mac | Terminal | `export AUTO_HEAL=true` |
| package.json | `package.json` | `npm run test:heal` |

---

## 🎉 You're All Set!

1. ✅ Create `.env` file
2. ✅ Set `AUTO_HEAL=true`
3. ✅ Run tests
4. ✅ Watch YAML files auto-update!

**Your framework will now fix broken XPaths automatically!** 🚀
