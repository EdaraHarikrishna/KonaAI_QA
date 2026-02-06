# 📂 Framework Anatomy & File-by-File Explanation

This document provides a comprehensive breakdown of every directory and file in the **KonaAi2.0 Covasant Automation Framework**. It explains **what** each file is and **why** it exists.

---

## 🏗️ Root Directory

| File | Description |
| :--- | :--- |
| **`.env`** | **Secrets Manager**. Stores sensitive data like `DB_PASSWORD`, `BASE_URL`, and `API_KEYS`. This file is ignored by Git to prevent leaks. |
| **`playwright.config.ts`** | **Mission Control**. The master configuration file. It sets the test directory, number of parallel workers (6), retry strategy (1 retry for self-healing), and reporting format (HTML/JSON). |
| **`package.json`** | **Dependency Manifest**. Lists all installed libraries (Playwright, Winston Logger, SQL Client) and defines run scripts like `npm run test` or `npm run test:heal`. |
| **`tsconfig.json`** | **TypeScript Compiler Rules**. Enforces strict typing (`strict: true`) to catch errors at compile time before the code runs. |
| **`worker-check.ps1`** | **Utility Script**. A PowerShell script likely used to check or kill hung Playwright worker processes on Windows. |

---

## ⚙️ `tests/core/` (The Engine)

This folder contains the "brain" of the framework. These files do the heavy lifting so the tests can be simple.

| File | Description |
| :--- | :--- |
| **`BasePage.ts`** | **The Parent Class**. Every Page Object (e.g., `LoginPage`) inherits from this. It automatically initializes the `Actions` wrapper, sets up the logger, and loads the YAML locator file into memory. |
| **`SelfHealingEngine.ts`** | **The Repairman**. If an element is not found, this class wakes up. It ignores the broken XPath, scans the DOM for similar elements (matching text/placeholder), updates the YAML file, and retries the action. |
| **`AuthManager.ts`** | **Access Control**. Manages user sessions. It knows which user (Admin, Guest, ClientIT) has which password (from `authData.json`) and handles the complex login flow properly. |
| **`fixtures.ts`** | **Dependency Injector**. Extends Playwright's default `test` object. It "injects" our custom tools (`actions`, `logger`, `auth`) into every test file so you don't have to import them manually. |
| **`BrowserManager.ts`** | **Context Handler**. Helper methods to launch new browser contexts or tabs dynamically, useful for multi-user tests (e.g., Admin and User logged in simultaneously). |
| **`ModulePermissions.ts`** | **Policy Definition**. A dictionary defining which roles have access to which features. Tests use this to verify if a user *should* see a button or not. |

---

## 🛠️ `tests/utils/` (The Helpers)

Reusable tools that can be called from anywhere.

| File | Description |
| :--- | :--- |
| **`actions.util.ts`** | **The Action Wrapper**. This is the most important utility. It wraps `page.click()` and `page.fill()`. If a Playwright action fails, this class catches the error and calls the `SelfHealingEngine`. |
| **`LocatorMapper.ts`** | **The Search Algorithm**. Used by the Healing Engine. It contains the logic to "score" elements on the page to decide which one is the likely replacement for a broken selector. |
| **`logger.util.ts`** | **The Scribe**. Uses the `winston` library to create structured logs. It generates a unique log file for every single test run to make debugging possible. |
| **`DbUtil.ts`** | **SQL Connector**. Connects to the SQL Database. Allows tests to run queries like `SELECT * FROM Users WHERE email = '...'` to verify backend data. |
| **`UserDB.ts`** | **User Data Helper**. A specialized version of DbUtil focused only on User tables (e.g., methods like `resetUserPassword()` or `deleteUser()`). |
| **`ExcelUtil.ts`** | **Report Handler**. Reads and writes Excel files. Used for validating export features or data-driving tests from extensive spreadsheets. |
| **`waitTime.util.ts`** | **Configuration constants**. Stores standard timeout values (e.g., `3000ms` for API, `60000ms` for page load) to ensure consistency across all tests. |
| **`yaml.util.ts`** | **File Parser**. Helper functions to safely read YAML locator files and convert them into JavaScript objects. |

---

## 🧠 `tests/pages/` (Page Objects)

These files represent the screens of your application. They contain **Logic Only** (no selectors).

| File | Description |
| :--- | :--- |
| **`LoginPage.ts`** | Encapsulates the Login Screen. Methods: `login()`, `forgotPassword()`. Loads `loginPage.yml`. |
| **`SSOPage.ts`** | Encapsulates the Single Sign-On flow. Handles external redirects (e.g., Microsoft/Google login) if applicable. |
| **`Organisation/RolesPage.ts`** | Manages the "Roles & Permissions" screen. logic to create new roles, edit permissions, and save. |
| **`Organisation/UsersPage.ts`** | Manages the "User Management" screen. Logic to invite users, suspend accounts, etc. |
| **`ProjectManagement/ProjectCreatePage.ts`** | Handles the long "Create Project" wizard steps (entering name, dates, assigning members). |

---

## 🗄️ `tests/locators/` (The Data)

YAML files that store the XPaths and CSS selectors.

| File | Description |
| :--- | :--- |
| **`loginPage.yml`** | Stores selectors for the Login Page. Example: `username: //input[@id='email']`. |
| **`projectManagement/projectCreate.yml`** | Stores huge list of selectors for the Project Creation wizard form fields. |

---

## 📝 `tests/specs/` (The Tests)

The actual executable test scripts.

| File | Description |
| :--- | :--- |
| **`authentication/loginFunctionality.spec.ts`** | **TC Suite**. Verifies standard login, wrong passwords, empty fields, and account lockout. |
| **`projectManagement/projectCreate.spec.ts`** | **TC Suite**. End-to-end flow of creating a project, verifying it appears in the list, and checking the DB. |
| **`questionnaireBuilder/fullWorkflow.spec.ts`** | **TC Suite**. Complex flow: Create Questions -> Add to Section -> Add to Questionnaire -> Publish. |

---
*Generated by Antigravity Agent for KonaAi2.0 Framework Documentation.*
