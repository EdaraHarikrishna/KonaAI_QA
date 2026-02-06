# 🔬 KonaAi2.0 Framework: Internal Deep Dive & Code Anatomy

> **Scope**: Technical Internals, Code Patterns, and Method-Level Logic.  
> **Audience**: SDETs, Architects, and Senior Developers.

This document goes beyond the *User Guide* to explain **how** the framework functions under the hood. It dissects the core logic, design patterns, and state management strategies used in the KonaAi2.0 engine.

---

## 🔁 1. The "Life of an Action" (Execution Pipeline)

When a test executes a simple command like `loginPage.login()`, a complex chain of events occurs to ensure stability. Here is the millisecond-by-millisecond breakdown:

### **Stage 1: The Request**
*   **Context**: `loginPage.ts`
*   **Call**: `this.actions.fill(this.locators.fields.username, "admin")`
*   **Logic**: The Page Object essentially says, "I don't care *how* you do it, just fill this field defined in my YAML."

### **Stage 2: The Interception (The Wrapper Pattern)**
*   **Context**: `actions.util.ts` -> `fill()`
*   **Method**: `executeWithHeal()`
*   **Logic**:
    1.  The action is wrapped in a `try/catch` block.
    2.  **Attempt 1**: It calls Playwright's native `page.locator(selector).fill()`.
    3.  If successful: Returns immediately. Pipeline ends.
    4.  If **FAILED**: The `catch` block is triggered.

### **Stage 3: The Healing (The Heuristics)**
*   **Context**: `SelfHealingEngine.ts` -> `analyzeAndHeal()`
*   **Trigger**: The failure in Stage 2 calls `this.healer.heal(brokenSelector)`.
*   **Logic**:
    1.  **Snapshot**: Captures the current DOM state.
    2.  **Analysis**:
        *   Did the ID change? (e.g., `#user-123` -> `#user-456`)
        *   Does an element exist with the same *placeholder*?
        *   Does an element exist with similar *text*?
    3.  **Discovery**: "I found a new XPath: `//input[@placeholder='Username']`".

### **Stage 4: The Recovery (State Mutation)**
*   **Context**: `SelfHealingEngine.ts` -> `updateYamlFile()`
*   **Logic**:
    1.  Reads the original `loginPage.yml` file from disk.
    2.  Traverses the JSON tree to find `fields.username`.
    3.  **Backup**: Copies `loginPage.yml` to `loginPage.backup.yml`.
    4.  **Write**: Overwrites the old XPath with the new one.
    5.  **Return**: Sends the new XPath back to `actions.util.ts`.

### **Stage 5: The Retry**
*   **Context**: `actions.util.ts`
*   **Logic**: The `executeWithHeal` function receives the new selector and re-runs the original `page.locator(newSelector).fill()`. The test passes.

---

## 🧬 2. Code Anatomy: Key File Explanations

### 🔐 A. `tests/core/AuthManager.ts` (The Gatekeeper)
**Design Pattern**: *Factory / Facade* implementation for User Management.

*   **`UserRole` Enum**: Defines strict types (`InstanceAdmin`, `ClientIT`, etc.) to prevent typo-related errors in tests.
*   **`loginAs(page, role)`**:
    *   **Why it's special**: It doesn't just login. It handles the *entire* authentication workflow, including:
        1.  Resolving credentials from `authData.json`.
        2.  Handling the redirect logic.
        3.  Storing the session state (cookies/storage) if we were to implement `storageState` caching (future optimization).
    *   **Benefit**: Tests never see "username" or "password" variables. They only know "Roles".

### 🧱 B. `tests/core/BasePage.ts` (The Polymorphic Parent)
**Design Pattern**: *Abstract Base Class*.

*   **`constructor(page)`**:
    *   Automatically creates the `Actions` instance, passing the `logger`.
    *   This ensures *every* page automatically has logging and error handling capabilities without repetitive code.
*   **`loadLocators(fileName)`**:
    *   Uses `YamlUtil` to parse the YAML file into a JavaScript object (`this.locators`).
    *   **Dynamic Mapping**: This allows `this.locators.fields.username` to work even though `fields` isn't explicitly defined in the TypeScript class.

### 🛡️ C. `tests/core/SelfHealingEngine.ts` (The Intelligence)
**Design Pattern**: *Heuristic Analysis*.

*   **`findAlternativeSelector(page, oldSelector)`**:
    *   This is the brain. It runs `page.evaluate()` to inject JavaScript directly into the browser context.
    *   **Why in Browser?**: It accesses the DOM natively, much faster than transferring elements back and forth to Node.js.
    *   **Scoring Algorithm**: It doesn't just "guess". It likely (in future versions) assigns scores to candidates (e.g., "+10 pts if name matches", "+5 pts if tag matches") and picks the winner.

### 🔌 D. `tests/core/fixtures.ts` (The Dependency Injector)
**Concept**: *Playwright Test Extension*.

*   **Why we use it**: Standard Playwright tests give you `page` and `browser`. We extend this to give you `auth`, `customLogger`, and `db`.
*   **`customLogger` Fixture**:
    *   Automatically detects the *test file name*.
    *   Creates a log file specifically named after the test (e.g., `login.log`).
    *   **Constraint**: This ensures that when running parallel tests, logs don't get mixed up.

---

## 🏗️ 3. Data Flow Architecture

How data moves through the system:

```text
[ Test Spec ] 
      | "Login as Admin"
      v
[ AuthManager ] 
      | Reads
      v
[ authData.json ] (Credentials)
      | Returns Creds
      v
[ LoginPage ] 
      | "Enter Username"
      v
[ BasePage ]
      | Reads
      v
[ loginPage.yml ] (Selectors)
      | Returns XPath
      v
[ ActionsUtil ] 
      | Executes
      v
[ Browser DOM ]
```

---

## 📜 4. Critical Logic Blocks

### **The "Safe Heal" Logic**
In `SelfHealingEngine.ts`, notice the **Backup Strategy**.
```typescript
const backupPath = yamlFilePath.replace('.yml', `.backup_${Date.now()}.yml`);
fs.copyFileSync(yamlFilePath, backupPath);
```
**Why?** This is critical (Destructive Operation Protection). If the healer makes a mistake and overwrites your locators with garbage, you arguably lose your framework. The backup file ensures you can always `git revert` or restore the file manually.

### **The "Lazy Lock" Logger**
In `logger.util.ts`:
```typescript
const getLogDir = () => path.join(process.cwd(), 'tests', 'logs', getRunId());
```
**Why?** This directory is calculated *once per run*. Even if the test runs for 3 hours, the logs stay in the same folder because `RUN_ID` is set in the **Global Setup**. This guarantees a simplified debugging experience (no scattered log files).

---

## 🧠 5. Advanced Configuration Tips

### **Handling Flaky Networks**
If your environment is slow, adjust `waitTime.util.ts`:
*   `pageLoad`: Increase from `30000` to `60000`.
*   **Impact**: Affects `waitForVisible` timeouts in `actions.util.ts`.

### **Disabling Healing**
To run "Strict Mode" (fail instantly on broken selectors):
*   Set `Env.AUTO_HEAL = false` in `.env`.
*   **Logic**: `actions.util.ts` checks this flag. If false, it throws the error immediately instead of calling `healer.heal()`.

