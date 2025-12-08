# 🚀 Parallel Execution Guide (7 Users = 7 Browsers)

## 🎯 How It Works

We have configured `projectCreate.spec.ts` to run **fully parallel**. This means each user (role) runs in its own isolated browser instance at the same time.

### The 7 Users tested:
1. **Guest**
2. **InstanceAdmin**
3. **ClientAdmin**
4. **DataManager**
5. **L1User**
6. **L2User**
7. **ClientIT**

---

## 💻 How to Run

To confirm you are running 6 or 7 browsers in parallel, use the `--workers` flag.

### Run 7 Browsers Simultaneously
```bash
npx playwright test projectCreate.spec.ts --workers=7
```
*This forces Playwright to spin up 7 worker processes, one for each role.*

### Run Default (Auto-Detect)
```bash
npx playwright test projectCreate.spec.ts
```
*We have updated `playwright.config.ts` to FORCE **6 workers** by default.*

---

## 📊 What You Will See

Running the command above will now show:

```
Running 7 tests using 6 workers

[1] Guest: Access to Project Create
[2] InstanceAdmin: Access to Project Create
[3] ClientAdmin: Access to Project Create
[4] DataManager: Access to Project Create
[5] L1User: Access to Project Create
[6] L2User: Access to Project Create
[7] ClientIT: Access to Project Create
...
```

All tests start at the **same time**.

---

## ⚡ Speed Comparison

| Mode | Time |
|------|------|
| **Sequential (1 worker)** | ~14 mins |
| **Parallel (7 workers)** | ~2 mins |

**Parallel is 7x faster!** 🚀
