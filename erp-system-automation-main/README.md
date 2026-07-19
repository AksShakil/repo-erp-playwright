# Firewood System Automation

Playwright-based end-to-end (E2E) test suite for the Firewood System application.

## 📋 Project Overview

This repository contains Playwright tests that validate key workflows: login, client management, supplier management, sales, and accounting transactions.

## 🏗️ Project Structure

```
firewood-system-automation/
├── .github/workflows/
│   └── playwright.yml         # CI: lint → smoke suite → upload report
├── playwright.config.js
├── eslint.config.js
├── .prettierrc / .prettierignore
├── playwright/                # Playwright runtime artifacts
│   └── .auth/                 # Generated auth storageState (gitignored)
├── data/                      # Generated test-run data (gitignored)
│   ├── clientData.json        # written by test-data/factories/client.factory.js
│   ├── supplierData.json      # written by test-data/factories/supplier.factory.js
│   └── saleData.json          # written by test-data/factories/sale.factory.js
├── pages/                     # Page Object Models (POM), grouped by module
│   ├── base.page.js           # BasePage — shared click/fill/wait/dropdown helpers
│   ├── components/            # Shared widgets reused across modules
│   │   ├── data-table.component.js   # row lookup + row-action menu (edit/delete/adjust-due)
│   │   └── multiselect.component.js  # "pick a random dropdown option" helper
│   └── modules/
│       ├── login/login.page.js
│       ├── dashboard/dashboard.page.js
│       ├── client/client.page.js
│       ├── supplier/supplier.page.js
│       └── sale/sale.page.js
├── tests/
│   ├── auth.setup.js          # Playwright "setup project" — logs in once, saves storageState
│   └── modules/
│       ├── login/login.spec.js
│       ├── client/
│       │   ├── client-test-helpers.js
│       │   ├── client-create.spec.js
│       │   ├── client-edit.spec.js
│       │   └── client-delete.spec.js
│       ├── supplier/
│       │   ├── supplier-test-helpers.js
│       │   ├── supplier-create.spec.js
│       │   └── supplier-edit.spec.js
│       └── sale/
│           ├── sale-test-helpers.js
│           └── sale.spec.js
├── test-data/
│   └── factories/              # generate + persist test data, one file per entity
│       ├── client.factory.js   # generateClientData() / saveClient()
│       ├── supplier.factory.js # generateSupplierData() / saveSupplier()
│       └── sale.factory.js     # generateSaleData() / saveSale()
├── utils/                      # Generic, entity-agnostic infrastructure only
│   ├── config.js               # env-backed config; fails fast if creds are missing
│   ├── constants.js            # timeouts, endpoints, alert messages, ...
│   ├── logger.js                # step/section/assert console logging
│   └── saveData.js             # generic "append to JSON file" used by the factories
├── fixtures/
│   └── files/                  # upload fixtures used in tests (joel.jpg, rdr.jpg, ...)
├── scripts/
│   └── scaffold-module.js      # npm run scaffold:module -- <name> — generates a new module's boilerplate
├── playwright-report/          # HTML test reports (generated, gitignored)
└── test-results/               # Test artifacts and traces (generated, gitignored)
```

Notes:
- Pages and tests are grouped **by module** (`login`, `client`, `supplier`, `sale`, `dashboard`), not dumped in one flat folder — this is the layout to keep extending as new modules are added.
- Each module's own spec files are split by scenario type where it has enough tests to warrant it (`client-create` / `client-edit` / `client-delete`); smaller modules stay as one file (`login.spec.js`, `sale.spec.js`).
- Login credentials and negative-test values live in environment variables (`utils/config.js`), not in a committed JSON file — see Environment Setup below.
- `utils/saveData.js` is the only generic persistence helper; `saveClient`/`saveSupplier`/`saveSale` live next to their matching `generate*Data()` factory in `test-data/factories/`, since generating and logging a given entity's data are the same concern. The logged files in `data/*.json` are gitignored — they're runtime output, not source.

## 🛠️ Quick Setup

Install dependencies and browsers:

```bash
npm install
npx playwright install
```

## 🔐 Environment Setup

Copy the example env file and fill in real values for your trial tenant:

```bash
cp .env.example .env
```

`VALID_PHONE`, `VALID_EMAIL`, and `VALID_PASSWORD` are required — the suite fails fast on startup if they're missing. Never commit `.env`.

## 🚀 Run Tests

**All tests:**

```bash
npx playwright test
# or
npm test
```

**Everything in one module folder** (path is a prefix match, so this runs every spec under it):

```bash
npx playwright test tests/modules/peoples/client
npx playwright test tests/modules/sale
```

**A single spec file:**

```bash
npx playwright test tests/modules/peoples/client/client-edit.spec.js
```

**A single test by name** (`-g` matches against the test title):

```bash
npx playwright test tests/modules/peoples/client/client-edit.spec.js -g "TC_05"
npx playwright test -g "Login with valid phone"
```

**By tag** (every test carries `@smoke`/`@regression` plus a module tag like `@client`):

```bash
npm run test:smoke
npm run test:regression
npx playwright test --grep @client
```

**Auth setup only** (regenerates the storageState file used by every other module):

```bash
npx playwright test --project="auth setup"
```

### 🐢 Slow-motion / human-like playback (watch the run)

Locally the suite is already headed and plays back like a human is driving it (see `utils/visualUtils.js`, wired in via `utils/test-base.js` + `utils/fixtures.js`):

- a `🚀 Running Test: ...` banner announces each test before its actions start
- a visible sky-blue cursor glides to every element and pulses a ripple on click
- inputs are typed character by character instead of being pasted instantly

All of this is automatically disabled on CI/headless runs. On top of it, `SLOW_MO` (milliseconds, default **300** locally) adds a pause to every action — note it also applies to *each keystroke* of the human typing, so keep it modest:

```bash
# Full project in slow motion (default 300ms; raise it to watch more comfortably)
SLOW_MO=600 npx playwright test

# One module folder
SLOW_MO=600 npx playwright test tests/modules/system-administration/managements/unit

# One spec file
SLOW_MO=600 npx playwright test tests/modules/peoples/client/client-edit.spec.js

# One test case by title
SLOW_MO=600 npx playwright test tests/modules/peoples/client/client-edit.spec.js -g "TC_05"
```

To run **fast and invisible** instead (CI-style), disable both:

```bash
HEADLESS=true SLOW_MO=0 npx playwright test
```

You can also set `SLOW_MO`/`HEADLESS` once in your `.env` instead of prefixing every command.

**Interactive / debug modes:**

```bash
npm run test:ui       # Playwright's UI mode — pick and re-run individual tests
npm run test:debug    # step through with the inspector
npm run test:headed   # see the browser while it runs
```

**View the last HTML report:**

```bash
npm run test:report
```

## 🧱 Scaffold a New Module

Adding a module (e.g. `warehouse`) touches `pages/`, `tests/`, and `test-data/factories/` at once, each with its own boilerplate. Generate all of it with:

```bash
npm run scaffold:module -- <module-name>
# or, to be prompted for the name too:
npm run scaffold:module
```

It asks for the plural form and the sidebar test-ids (the only bits it can't infer), then creates:

- `pages/modules/<name>/<name>.page.js` — extends `BasePage`, with navigation/table/modal locators wired up and `TODO`s where the real form fields go
- `tests/modules/<name>/<name>-test-helpers.js` — the `goTo<Name>s()` navigation helper
- `tests/modules/<name>/<name>-create.spec.js` — a starter spec (`TC_01`/`TC_02`) already tagged and wired to auto-save data
- `test-data/factories/<name>.factory.js` — `generate<Name>Data()` / `save<Name>()`
- a `data/<name>Data.json` entry in `.gitignore`

It never overwrites an existing file — rerunning it for an existing module only fills in whatever's missing. After it runs, fill in the real test-ids/fields and extend the spec with the module's actual test cases (see `tests/modules/peoples/client/` for a fully fleshed-out example with edit/delete).

## 🧹 Code Quality

```bash
npm run lint          # ESLint (includes eslint-plugin-playwright's recommended rules)
npm run lint:fix       # auto-fix what's fixable
npm run format         # Prettier — write
npm run format:check   # Prettier — check only (used in CI)
```

## 📦 Test Data

- `test-data/factories/*.factory.js` generate realistic fake data per entity (`generateClientData`, `generateSupplierData`, `generateSaleData`) and log every passed test's data to `data/*.json` for local inspection (`saveClient`, `saveSupplier`, `saveSale`) — those log files are gitignored.
- `utils/config.js` provides `config.user.*` for login credentials and negative-test values, all sourced from environment variables.

## ✅ Best Practices (repo conventions)

1. Page objects live under `pages/modules/<name>/` and extend `BasePage` (`pages/base.page.js`) for shared click/fill/wait/dropdown helpers. Shared widgets (row actions, multiselect dropdowns) live in `pages/components/`, not copy-pasted per page.
2. Tests live under `tests/modules/<name>/` and should not perform manual login (outside of `login.spec.js` itself) — use `auth.setup.js` and `storageState` for pre-authenticated sessions.
3. Every test carries at least one tag (`@smoke`, `@regression`, plus a module tag like `@client`) so `npm run test:smoke` / `test:regression` select something real.
4. Credentials and negative-test values come from `utils/config.js` (env-backed) — never hardcode them in a spec or commit them to a data file.
5. Run tests sequentially (project config sets single worker) to avoid cross-test state issues — the suite shares one live trial tenant with no per-test data isolation yet.
6. Run `npm run lint` and `npm run format:check` before pushing — CI runs both ahead of the smoke suite.
7. Start a new module with `npm run scaffold:module -- <name>` rather than hand-copying an existing one — it keeps the file layout and naming consistent across `pages/`, `tests/`, and `test-data/factories/`.



Full project: SLOW_MO=1500 npx playwright test
One module: SLOW_MO=1500 npx playwright test tests/modules/system-administration/managements/unit
Single file: SLOW_MO=1500 npx playwright test tests/modules/peoples/client/client-edit.spec.js
Single test case: upore-r file path + -g "TC_05"à


## 🔗 Resources

- Playwright docs: https://playwright.dev

---

**Last Updated:** July 17, 2026
