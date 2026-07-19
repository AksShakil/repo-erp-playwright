# Best Practices Guide - Firewood System Automation

## 📚 Table of Contents
1. [Project Structure](#project-structure)
2. [Page Objects](#page-objects)
3. [Test Writing](#test-writing)
4. [Data Management](#data-management)
5. [Locators](#locators)
6. [Error Handling](#error-handling)
7. [Performance](#performance)
8. [Debugging](#debugging)

---

## Project Structure

### ✅ DO:
```
tests/
  ├── smoke/           # Quick smoke tests
  ├── regression/      # Full regression suite
  ├── integration/     # Multi-step workflows
  └── fixtures/        # Shared test setup
```

### ❌ DON'T:
```
tests/
  ├── test1.spec.js
  ├── test2.spec.js    # Unorganized - hard to maintain
  └── test99.spec.js
```

---

## Page Objects

### ✅ DO: Extend BasePage for Common Functionality

```javascript
import { BasePage } from './BasePage.js';

export class ClientPage extends BasePage {
  constructor(page) {
    super(page);
    
    // Group locators logically
    this.navigation = {
      sidebar: page.getByTestId('sidebar-menu'),
      clientsMenu: page.getByTestId('sidebar-clients'),
    };
    
    this.forms = {
      firstName: page.getByTestId('first_name'),
      lastName: page.getByTestId('last_name'),
      phone: page.getByTestId('phone'),
    };
    
    this.buttons = {
      add: page.getByTestId('table-add'),
      submit: page.getByTestId('submit'),
      delete: page.getByTestId('delete-btn'),
    };
  }

  async createClient(clientData) {
    this.logger.step(1, 'Click Add button');
    await this.clickElement(this.buttons.add, 'Add Client');
    
    this.logger.step(2, 'Fill client form');
    await this.fillForm({
      first_name: clientData.firstName,
      last_name: clientData.lastName,
      phone: clientData.phone,
    });
    
    this.logger.step(3, 'Submit form');
    await this.clickElement(this.buttons.submit, 'Submit');
  }
}
```

### ❌ DON'T: Unorganized or Redundant Methods

```javascript
// Bad - methods are scattered and inefficient
class ClientPage {
  async doSomethingOne() { /* ... */ }
  async doSomethingTwo() { /* ... */ }
  async doSomethingThree() { /* ... */ }
  // No grouping or clear purpose
}
```

---

## Test Writing

### ✅ DO: Use Descriptive Test Names and Tags

```javascript
test('@smoke @client Create client with mandatory fields', async ({ page }) => {
  // Clear what's being tested
});

test('@regression @client Validate client deletion with outstanding balance', async ({ page }) => {
  // Specific scenario
});
```

### ✅ DO: Use Test Steps for Clarity

```javascript
test('@smoke Create client', async ({ page }) => {
  const clientPage = new ClientPage(page);
  
  logger.section('Create New Client');
  logger.step(1, 'Navigate to clients');
  await clientPage.navigateToClients();
  
  logger.step(2, 'Click Add button');
  await clientPage.openAddModal();
  
  logger.step(3, 'Fill form data');
  const client = generateClientData();
  await clientPage.fillClientForm(client);
  
  logger.step(4, 'Submit form');
  await clientPage.submitForm();
  
  logger.step(5, 'Verify success');
  await expect(clientPage.successAlert).toBeVisible();
});
```

### ❌ DON'T: Write Tests Without Structure

```javascript
// Bad - no structure, hard to debug
test('client test', async ({ page }) => {
  await page.goto('/clients');
  await page.click('button');
  await page.fill('input', 'test');
  await page.click('button');
  await expect(page.locator('.success')).toBeVisible();
});
```

### ✅ DO: Use Fixtures for Setup

```javascript
// fixtures/auth.fixture.js
import { test as base } from '@playwright/test';
import LoginPage from '../../Pages/LoginPage.js';
import { config } from '../../Utils/config.js';

export const test = base.extend({
  authenticatedPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.doLogin(
      config.user.validPhone,
      config.user.validPassword
    );
    await use(page);
  }
});

// In test file:
import { test, expect } from './fixtures/auth.fixture.js';

test('Create client as authenticated user', async ({ authenticatedPage }) => {
  // User is already logged in
  const clientPage = new ClientPage(authenticatedPage);
  // ... rest of test
});
```

---

## Data Management

### ✅ DO: Use Environment Variables

```javascript
// .env
VALID_PHONE=01931590912
VALID_EMAIL=user@example.com
VALID_PASSWORD=SecurePass123

// Utils/config.js
export const config = {
  user: {
    validPhone: process.env.VALID_PHONE,
    validEmail: process.env.VALID_EMAIL,
    validPassword: process.env.VALID_PASSWORD,
  }
};

// In tests:
import { config } from '../Utils/config.js';
const phone = config.user.validPhone;
```

### ✅ DO: Use Faker for Dynamic Data

```javascript
import { generateClientData } from '../Utils/fakerData.js';

test('Create client with faker data', async ({ page }) => {
  const client = generateClientData();
  // Returns: { firstName, lastName, phone, email, etc. }
  await clientPage.fillForm(client);
});
```

### ❌ DON'T: Hardcode Test Data

```javascript
// Bad - hardcoded data in test file
test('Create client', async ({ page }) => {
  await page.fill('[name="firstName"]', 'John');    // ❌ BAD
  await page.fill('[name="lastName"]', 'Doe');      // ❌ BAD
  await page.fill('[name="phone"]', '01931590912'); // ❌ BAD
});
```

---

## Locators

### ✅ DO: Use Stable Selectors (Priority Order)

```javascript
// 1. testId (most stable)
this.firstName = page.getByTestId('first_name');

// 2. Role (semantic, accessible)
this.submitBtn = page.getByRole('button', { name: 'Submit' });

// 3. Text content (when stable)
this.header = page.getByText('Welcome');

// 4. Placeholder (for inputs)
this.emailInput = page.getByPlaceholder('Email address');

// 5. Label (for form fields)
this.checkbox = page.getByLabel('I agree');
```

### ❌ DON'T: Use Fragile Selectors

```javascript
// BAD - Changes if HTML structure changes
this.button = page.locator('div > div > button'); // ❌ Too specific
this.link = page.locator('a.header-section.nav-item.active'); // ❌ Multiple classes

// BAD - Index-based (brittle)
this.deleteBtn = page.locator('button').last(); // ❌ What if order changes?
this.input = page.locator('input').nth(2); // ❌ Position-dependent
```

### ✅ DO: Request testIds from Developers

If testIds don't exist, ask the dev team:
```javascript
// Work with devs to add data-testid attributes
// <input data-testid="client-phone" />
// <button data-testid="submit-btn">Submit</button>
```

---

## Error Handling

### ✅ DO: Add Meaningful Error Messages

```javascript
// Good
await expect(
  page.getByText('Success'),
  'Client should be created successfully'
).toBeVisible({ timeout: TIMEOUTS.LONG });

// Better - with detailed context
await expect(
  page.getByRole('listitem').filter({ hasText: 'Successfully' }),
  'Success alert should appear within 20 seconds after submitting client form'
).toBeVisible({ timeout: TIMEOUTS.FORM_SUBMISSION });
```

### ✅ DO: Handle Expected Errors

```javascript
test('Logout with confirmation', async ({ page }) => {
  const dashboardPage = new DashboardPage(page);
  
  try {
    await dashboardPage.logout();
    await expect(page).toHaveURL('/login');
    logger.success('✓ Logout successful');
  } catch (error) {
    logger.error(`Logout failed: ${error.message}`);
    await page.screenshot({ path: 'logout-failure.png' });
    throw error;
  }
});
```

---

## Performance

### ✅ DO: Set Appropriate Timeouts

```javascript
import { TIMEOUTS } from '../Utils/constants.js';

// Short operations
await expect(element).toBeVisible({ timeout: TIMEOUTS.SHORT }); // 5s

// Form submissions
await expect(alert).toBeVisible({ timeout: TIMEOUTS.FORM_SUBMISSION }); // 15s

// Page navigation
await page.waitForURL('/dashboard', { timeout: TIMEOUTS.NAVIGATION }); // 30s
```

### ❌ DON'T: Use Generic/Long Timeouts

```javascript
// Bad - arbitrary timeouts
await expect(element).toBeVisible({ timeout: 100000 }); // Too long
await page.waitForTimeout(5000); // Hard waits are bad
```

### ✅ DO: Reuse Test Data

```javascript
// Bad - regenerates data for each test
test.beforeEach(async ({ page }) => {
  const client = generateClientData();
  await createClientViaUI(page, client);
});

// Better - create once, reuse
test.beforeAll(async () => {
  const testClient = await createClientViaAPI();
});
```

---

## Debugging

### ✅ DO: Use Logger for Debugging

```javascript
import { Logger } from '../Utils/logger.js';

const logger = new Logger('ClientTests');

test('Create client', async ({ page }) => {
  logger.section('Client Creation Flow');
  logger.step(1, 'Navigate to clients page');
  logger.data('Client Data', clientData);
  logger.debug('Page URL: ' + page.url());
  
  // ... test code ...
  
  logger.success('✓ Test completed');
});

// Run with verbose output:
// VERBOSE=true npm run test
```

### ✅ DO: Capture Screenshots on Failure

```javascript
test.afterEach(async ({ }, testInfo) => {
  if (testInfo.status === 'failed') {
    await page.screenshot({
      path: `./test-results/screenshots/${testInfo.title}-failure.png`,
    });
  }
});
```

### ✅ DO: Use Debug Mode

```bash
# Interactive debug mode
npm run test:debug

# UI mode (best for debugging)
npm run test:ui

# Headed mode
npm run test:headed
```

### ✅ DO: Enable Traces on Failure

In `playwright.config.js`:
```javascript
use: {
  trace: 'on-first-retry', // Automatically traces failed tests
}
```

View trace:
```bash
npx playwright show-trace path/to/trace.zip
```

---

## Running Tests Efficiently

### ✅ DO: Run Tests by Category

```bash
# Smoke tests only
npm run test:smoke

# Regression tests
npm run test:regression

# Specific browser
npm run test:chrome

# Interactive UI
npm run test:ui

# Debug mode
npm run test:debug
```

### ✅ DO: Run Tests in Parallel (When Safe)

```javascript
// In playwright.config.js
fullyParallel: true,  // For independent tests
workers: 4,           // Use multiple workers
```

### ❌ DON'T: Leave Broken Tests

Always keep tests in passing state. Mark as `test.skip()` if broken:
```javascript
test.skip('Feature not yet implemented', async ({ page }) => {
  // ...
});
```

---

## Code Quality Checklist

- [ ] All tests have `@tag` for filtering
- [ ] All tests have descriptive names
- [ ] All tests use logger for steps
- [ ] All sensitive data uses environment variables
- [ ] All timeouts use constants, not hardcoded values
- [ ] All locators use stable selectors (testId preferred)
- [ ] All error messages are descriptive
- [ ] All async operations have proper error handling
- [ ] No hardcoded waits (`page.waitForTimeout`)
- [ ] No `test.only()` in version control
- [ ] Page objects extend BasePage
- [ ] Tests follow AAA pattern (Arrange, Act, Assert)

---

## Resources

- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Page Objects Pattern](https://playwright.dev/docs/pom)
- [Locator Guide](https://playwright.dev/docs/locators)
- [Debugging Guide](https://playwright.dev/docs/debug)

---

**Last Updated:** July 3, 2026
