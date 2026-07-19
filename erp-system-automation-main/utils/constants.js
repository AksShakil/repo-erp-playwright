/**
 * Application-wide constants and configuration values
 */

export const TIMEOUTS = {
  SHORT: 5000,
  MEDIUM: 10000,
  LONG: 20000,
  FORM_SUBMISSION: 15000,
  NAVIGATION: 30000,
  EXTRA_LONG: 40000,
};

export const ENDPOINTS = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  CLIENTS: '/clients',
  SUPPLIERS: '/suppliers',
  SALES: '/sales',
  SETTINGS: '/settings',
};

export const SELECTORS = {
  // Common
  MODAL_CLOSE: '[data-testid="modal-footer-close"]',
  SUCCESS_ALERT: '[role="listitem"]:has-text("Successfully")',
  ERROR_ALERT: '[role="listitem"]:has-text("Error")',
  LOADING_SPINNER: '.spinner, .loader, [role="status"]',

  // Sidebar
  SIDEBAR_MENU: '[data-testid="sidebar-menu"]',

  // Forms
  SUBMIT_BTN: '[data-testid="submit"]',
  UPDATE_BTN: 'button:has-text("Update")',
  DELETE_BTN: 'button:has-text("Delete")',
  CANCEL_BTN: 'button:has-text("Cancel")',
};

export const TEST_DEFAULTS = {
  RETRY_COUNT: 0,
  WORKERS: 1,
  HEADLESS: false,
  SLOW_MO: 1000,
};

export const ALERT_MESSAGES = {
  SUCCESS_SAVED: 'Successfully Saved',
  SUCCESS_UPDATED: 'Successfully Updated',
  SUCCESS_DELETED: 'Successfully Deleted',
  ERROR_VALIDATION: 'must be',
  CLIENT_HAS_DUE: 'Client has due',
};

export const REGEX_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_BD: /^01[0-9]{9}$/,
  URL: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/,
  NUMBERS_ONLY: /^\d+$/,
  ALPHANUMERIC: /^[a-zA-Z0-9]+$/,
};

export const WAIT_CONDITIONS = {
  VISIBLE: { state: 'visible' },
  HIDDEN: { state: 'hidden' },
  ATTACHED: { state: 'attached' },
  DETACHED: { state: 'detached' },
};
