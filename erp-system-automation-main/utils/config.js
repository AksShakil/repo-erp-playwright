/**
 * Centralized configuration management
 * Reads from environment variables with fallback defaults
 *
 * @typedef {Object} UserCredentials
 * @property {string} validPhone
 * @property {string} validEmail
 * @property {string} validPassword
 * @property {string} wrongPhone
 * @property {string} wrongEmail
 * @property {string} wrongPassword
 * @property {string} invalidPhone
 * @property {string} invalidEmail
 * @property {string} invalidEmailFormat
 * @property {string} invalidPassword
 * @property {string} emptyString
 */

/**
 * Fail fast on missing required env vars instead of silently
 * falling back to a real, checked-in credential.
 * @param {string} name
 * @returns {string}
 */
function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required env var: ${name}. Copy .env.example to .env and fill in real values.`
    );
  }
  return value;
}

export const config = {
  // Base Configuration
  baseURL: process.env.BASE_URL || 'https://abhishek.trialfirewoodlpg.com',
  environment: process.env.ENVIRONMENT || 'staging',

  // Test User Credentials
  /** @type {UserCredentials} */
  user: {
    // Real credentials for the trial tenant — no fallback, must come from .env / CI secrets
    validPhone: required('VALID_PHONE'),
    validEmail: required('VALID_EMAIL'),
    validPassword: required('VALID_PASSWORD'),

    // A syntactically valid but non-existent account, for "wrong credentials" negative tests
    wrongPhone: process.env.WRONG_PHONE || '01677546055',
    wrongEmail: process.env.WRONG_EMAIL || 'no-such-user@example.com',
    wrongPassword: process.env.WRONG_PASSWORD || 'WrongPass123',

    // Deliberately malformed input, for format-validation negative tests
    invalidPhone: process.env.INVALID_PHONE || '123',
    invalidEmail: process.env.INVALID_EMAIL || 'not-an-email',
    invalidEmailFormat: process.env.INVALID_EMAIL || 'not-an-email',
    invalidPassword: process.env.INVALID_PASSWORD || 'WrongPass123',
    emptyString: '',
  },

  // Browser Configuration
  browser: {
    headless: process.env.HEADLESS === 'true',
    slowMo: parseInt(process.env.SLOW_MO || '1000', 10),
    fullScreen: process.env.FULL_SCREEN === 'true',
    viewportWidth: process.env.VIEWPORT_WIDTH ? parseInt(process.env.VIEWPORT_WIDTH, 10) : null,
    viewportHeight: process.env.VIEWPORT_HEIGHT ? parseInt(process.env.VIEWPORT_HEIGHT, 10) : null,
  },

  // Test Execution Configuration
  test: {
    workers: parseInt(process.env.WORKERS || '1', 10),
    retries: parseInt(process.env.RETRIES || '0', 10),
    timeout: parseInt(process.env.TEST_TIMEOUT || '120000', 10),
    expectTimeout: parseInt(process.env.EXPECT_TIMEOUT || '30000', 10),
    actionTimeout: parseInt(process.env.ACTION_TIMEOUT || '30000', 10),
    navigationTimeout: parseInt(process.env.NAVIGATION_TIMEOUT || '60000', 10),
    // Pause after each test case finishes, before the next one starts (ms)
    delayBetweenTests: parseInt(process.env.TEST_DELAY_MS || '0', 10),
  },

  // Test Data Configuration
  data: {
    source: process.env.DATA_SOURCE || 'faker',
    fakerLocale: process.env.FAKER_LOCALE || 'en_US',
    fakerSeed: process.env.FAKER_SEED ? parseInt(process.env.FAKER_SEED, 10) : null,
    testDataDir: process.env.TEST_DATA_DIR || './data',
  },

  // Reporting Configuration
  report: {
    generate: process.env.GENERATE_REPORT !== 'false',
    reportDir: process.env.REPORT_DIR || './playwright-report',
    traceMode: process.env.TRACE_MODE || 'on-first-retry',
    screenshotOnFailure: process.env.SCREENSHOT_ON_FAILURE !== 'false',
    videoMode: process.env.VIDEO_MODE || 'off',
  },

  // Debug Configuration
  debug: {
    enabled: process.env.DEBUG === 'true',
    verbose: process.env.VERBOSE === 'true',
    ignoreHTTPErrors: process.env.IGNORE_HTTPS_ERRORS !== 'false',
  },

  // CI/CD Configuration
  ci: {
    isCI: process.env.CI === 'true',
    isGitHubActions: process.env.GITHUB_ACTIONS === 'true',
    slackWebhook: process.env.SLACK_WEBHOOK || '',
  },

  // Directory Configuration
  dirs: {
    tests: process.env.TESTS_DIR || './tests',
    pages: process.env.PAGES_DIR || './pages',
    utils: process.env.UTILS_DIR || './utils',
    screenshots: process.env.SCREENSHOTS_DIR || './test-results/screenshots',
    videos: process.env.VIDEOS_DIR || './test-results/videos',
  },
};

/**
 * Get config value with optional override
 * @param {string} path - Dot notation path (e.g., 'user.validPhone')
 * @param {*} defaultValue - Fallback value
 */
export function getConfig(path, defaultValue = null) {
  const keys = path.split('.');
  let value = config;

  for (const key of keys) {
    value = value?.[key];
    if (value === undefined) return defaultValue;
  }

  return value ?? defaultValue;
}

/**
 * Validate critical configuration on startup
 */
export function validateConfig() {
  const errors = [];

  if (!config.baseURL) {
    errors.push('BASE_URL is required');
  }

  if (!config.user.validPhone || !config.user.validEmail) {
    errors.push('Test user credentials are required');
  }

  if (errors.length > 0) {
    console.error('❌ Configuration Errors:');
    errors.forEach((err) => console.error(`   - ${err}`));
    process.exit(1);
  }

  console.log('✅ Configuration validated successfully');
}

export default config;
