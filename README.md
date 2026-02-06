# 🚀 KonaAi2.0 Covasant Application Automation Framework

## Overview
This is a sophisticated, enterprise-grade test automation framework built on **Playwright** and **TypeScript**. It is designed for high reliability, maintainability, and scalability.

**Key Feature**: 🛡️ **Self-Healing Engine**
This framework separates test logic from page selectors. If a UI element's ID or attribute changes, the Self-Healing Engine automatically detects the failure, finds the best matching element on the page, and **updates the locator YAML file automatically**.

## 🏗️ Architecture

![Architecture Flow](./framework_architecture_flow.jpg)

### Core Components
- **`tests/specs/`**: Test files (Logic).
- **`tests/pages/`**: Page Object Models (Abstractions).
- **`tests/locators/`**: **YAML** files containing selectors (Data).
- **`tests/core/`**: The "Brain". Contains `AuthManager`, `BasePage`, and `SelfHealingEngine`.
- **`tests/utils/`**: Helpers for Database, YAML parsing, and Actions.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- VS Code

### Installation
```bash
npm install
npx playwright install
```

### Running Tests
**Run all tests:**
```bash
npx playwright test
```

**Run with Self-Healing Enabled:**
```bash
npm run test:heal
```

## 🗺️ Roadmap & Features

| Feature | Status | Description |
| :--- | :--- | :--- |
| **Self-Healing Locators** | ✅ Done | Auto-fixes broken selectors in YAML. |
| **Role-Based Testing** | ✅ Done | Unified `AuthManager` for Guest, Admin, ClientIT, etc. |
| **Database Validation** | ✅ Done | Direct SQL/DB checks for data integrity. |
| **Visual Regression** | 🚧 Q2 | Pixel-perfect layout testing (Coming Soon). |
| **API Pre-Seeding** | 🚧 Q2 | Faster test setup using API calls. |

## 📁 Project Structure
```
root
├── tests
│   ├── core/           # Framework inner workings (Healing, BasePage)
│   ├── locators/       # YAML files (Selectors)
│   ├── pages/          # Page Objects
│   ├── specs/          # Test Scripts
│   └── utils/          # Helpers (DB, Logger)
├── config/             # Environment configs
└── playwright.config.ts
```

---
*Built for KonaAi2.0 Enterprise Automation.*
