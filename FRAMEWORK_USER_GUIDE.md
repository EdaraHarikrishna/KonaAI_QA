# 📘 KonaAi2.0 Covasant Automation Framework — Comprehensive User Guide

> **Version**: 2.0  
> **Type**: Self-Healing, Data-Driven, Page Object Model (POM)  
> **Engine**: Playwright + TypeScript

---

## 🏗️ 1. Framework Architecture & Tree Diagram

This framework is built to be **resilient** (self-healing) and **maintainable** (separation of concerns).

### 📂 Directory Structure Tree
```mermaid
graph TD
    Root[Root Directory]
    Root --> Config[playwright.config.ts]
    Root --> Tests[tests/]
    
    Tests --> Specs[specs/ <br> 📝 The Tests]
    Tests --> Pages[pages/ <br> 🧠 Page Objects]
    Tests --> Core[core/ <br> ⚙️ The Engine]
    Tests --> Locators[locators/ <br> 🗄️ YAML Data]
    Tests --> Utils[utils/ <br> 🛠️ Helpers]
    
    Specs --> Create[projectCreate.spec.ts]
    Pages --> PageClass[ProjectPage.ts]
    Locators --> YAML[projectPage.yml]
    Core --> Heal[SelfHealingEngine.ts]
```

### 🗂️ File-by-File Logic Explanation

| Directory | File | 🧠 Logic Implemented |
| :--- | :--- | :--- |
| **Root** | `playwright.config.ts` | **Control Center**: Configures 6 workers, 1 retry (for healing), and HTML reporting. |
| **tests/core** | `BasePage.ts` | **The Parent**: Inherits every page. Automates `Actions` initialization and loads the correct YAML locator file. |
| | `AuthManager.ts` | **The Keymaster**: Handles Role-Based Access Control (RBAC). Knows that `ClientAdmin` gets different creds than `Guest`. |
| | `SelfHealingEngine.ts` | **The Doctor**: If a selector fails, it captures the DOM, runs heuristics to find the "next best" element, and **updates the YAML file**. |
| | `fixtures.ts` | **The Injector**: Extends Playwright's `test` object. Injects `auth`, `customLogger`, and `performanceTracker` into every test. |
| **tests/utils** | `actions.util.ts` | **The Guard**: Wrapper around Playwright (e.g., `actions.click`). Intercepts failures to trigger Self-Healing. |
| | `LocatorMapper.ts` | **The Brain**: The algorithm used by the healer. Scores elements based on text matching, placeholders, and synonyms. |
| | `logger.util.ts` | **The Scribe**: Creates a unique log folder per run (using `RUN_ID`) to keep debugging organized. |
| **tests/pages** | `*.ts` | **The Interface**: Contains methods like `login()` or `createProject()`. **Crucially**: Contains NO selectors. |
| **tests/locators** | `*.yml` | **The Database**: Stores XPaths/CSS externally. This allows the code to remain clean while data changes. |

---

## 🚀 2. End-to-End Execution Flow (Example)

Let's trace exactly what happens when you run **`TC-01: Create Project`**.

### **Step 1: The Trigger**
You run:
```bash
npm run test
```

### **Step 2: Initialization (Global Setup)**
1.  **Config**: Playwright starts 6 workers.
2.  **Fixtures**: `fixtures.ts` creates a unique logger (`tests/logs/2026-02-04_run/projectCreate.log`).
3.  **Browser**: Needs a user. `fixtures.ts` calls `AuthManager.loginAs('ClientAdmin')`.
    *   *Logic*: `AuthManager` looks up `authData.json`, finds the credentials, and logs in securely.

### **Step 3: The Page & Data Load**
1.  Test calls: `const projectPage = new ProjectPage(page);`
2.  **BasePage Logic**:
    *   `constructor` runs.
    *   Calls `loadLocators('projectPage.yml')`.
    *   Parses YAML into `this.locators` object in memory.

### **Step 4: The Interaction (The "Guard" Logic)**
Test calls: `projectPage.createProject("New AI App")`
1.  **Page Object**: Calls `this.actions.fill(this.locators.fields.name, "New AI App")`.
2.  **Actions Wrapper**:
    *   Receives the XPath from YAML.
    *   Tries `page.locator(xpath).fill()`.
    *   **✅ Scenario A (Success)**: Element found. Action completes. Log: "Filled project name".
    *   **❌ Scenario B (Failure)**: Element ID changed. Action fails.
        *   `catch` block triggers `executeWithHeal`.
        *   **SelfHealingEngine** scans page for an input with placeholder "Project Name".
        *   Found! Updates `projectPage.yml` on disk.
        *   Retries action. **Success**.

### **Step 5: Verification & Report**
1.  Test calls `expect(successMessage).toBeVisible()`.
2.  Test finishes.
3.  **Teardown**: Video saved (if failed), Logs closed, HTML report generated in `tests/reports/`.

---

## 📖 3. User Guide

### **A. Running Tests**
*   **Run All**: `npm run test`
*   **Run Specific File**: `npx playwright test tests/specs/projectCreate.spec.ts`
*   **Run with Healing Enabled**: `npm run test:heal` (Ensures YAML files get updated).

### **B. Adding a New Test**
1.  **Create YAML**: Add `tests/locators/myFeature.yml`.
    ```yaml
    button:
      submit: //button[@id='submit']
    ```
2.  **Create Page Object**: Add `tests/pages/MyFeaturePage.ts`.
    ```typescript
    export class MyFeaturePage extends BasePage {
      constructor(page) { super(page); this.loadLocators('myFeature.yml'); }
      async submit() { await this.actions.click(this.locators.button.submit, 'Submit Btn'); }
    }
    ```
3.  **Create Spec**: Add `tests/specs/myFeature.spec.ts`.

### **C. Debugging Failures**
1.  Check `tests/reports/index.html` for the high-level error.
2.  Open `tests/logs/<Date>/<TestName>.log` for the detailed step-by-step trace.
3.  Watch `tests/logs/videos/<TestName>.webm`.

---

## 🔮 4. Feature Improvements roadmap

Based on the current state, here is the prioritized list of improvements to add:

### **Phase 1: Robustness (Immediate)**
*   [ ] **Healed Element Reporter**: A script to parse `healedLocators.json` and generate a Pull Request to commit the changes permanently.
*   [ ] **Flakiness Dashboard**: Analyze `summary.json` over time to spot tests that fail 10% of the time.

### **Phase 2: Speed (Next Month)**
*   [ ] **API Pre-Seeding**: Currently, we create users via UI. We should add `tests/api/UserManager.ts` to create users via REST API in milliseconds.
    *   *Impact*: Will reduce test time by ~40%.
*   [ ] **Dynamic Data**: Integrate `@faker-js/faker` to avoid "User already exists" errors by generating random emails: `testuser+${Date.now()}@kona.ai`.

### **Phase 3: Scale (Future)**
*   [ ] **Docker Support**: Add `Dockerfile` to run tests in a consistent Linux container.
*   [ ] **Visual Regression**: Add `percy` or Playwright's native `toHaveScreenshot()` to catch CSS/layout bugs.
