# Enterprise Automation Framework

A scalable, role-based Playwright framework for end-to-end testing.

## Features
- **Role-Based Architecture**: Separate test suites and configurations for each user role (Instance Admin, Client IT, etc.).
- **YAML Locators**: Selectors are decoupled from code and stored in `src/locators/`.
- **Centralized Config**: User credentials and environment settings in `config/`.
- **Rich Logging**: Custom Winston logger generates role-specific log files in `logs/`.
- **Parallel Execution**: Supports running all roles in parallel or specific roles individually.

## Folder Structure
```
enterprise-automation/
├── config/                 # User credentials & env config
├── src/
│   ├── core/               # Shared utilities (Logger, LocatorLoader, Login)
│   ├── locators/           # YAML locator files
│   ├── pages/              # Page Object Models (POM)
│   ├── test-data/          # JSON test data
│   └── tests/
│       └── roles/          # Role-specific test specs
│           ├── instance-admin/
│           ├── client-it/
│           └── ...
├── logs/                   # Execution logs
├── playwright.config.ts    # Main Playwright config
└── package.json
```

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Ensure `js-yaml` and `winston` are installed.

## Running Tests

### Run All Tests
```bash
npm test
# or
npm run test:all
```

### Run Specific Role
```bash
npm run test:instance-admin
npm run test:client-it
npm run test:client-admin
```

### Run with UI Mode
```bash
npx playwright test --ui
```

## Adding New Tests
1. **Locators**: Add a new YAML file in `src/locators/<module>/`.
2. **Page Object**: Create a POM in `src/pages/<module>/` that loads the YAML.
3. **Spec**: Create a spec file in `src/tests/roles/<role>/specs/`.
4. **Login**: Use `loginUser(page, UserRole.<ROLE>)` in `beforeEach`.
