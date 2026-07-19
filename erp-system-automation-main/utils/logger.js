/**
 * Logger utility for consistent logging across tests
 * Provides color-coded output and timestamp information
 */
export class Logger {
  constructor(context = 'Test') {
    this.context = context;
    this.logLevel = process.env.VERBOSE === 'true' ? 'DEBUG' : 'INFO';
  }

  #formatMessage(level, message) {
    const timestamp = new Date().toISOString().split('T')[1].slice(0, 8);
    return `[${timestamp}] [${level}] [${this.context}] ${message}`;
  }

  info(message) {
    console.log(`ℹ️  ${this.#formatMessage('INFO', message)}`);
  }

  success(message) {
    console.log(`✅ ${this.#formatMessage('SUCCESS', message)}`);
  }

  error(message) {
    console.error(`❌ ${this.#formatMessage('ERROR', message)}`);
  }

  warning(message) {
    console.warn(`⚠️  ${this.#formatMessage('WARN', message)}`);
  }

  debug(message) {
    if (this.logLevel === 'DEBUG') {
      console.log(`🔍 ${this.#formatMessage('DEBUG', message)}`);
    }
  }

  trace(message, error = null) {
    console.trace(`🔗 ${this.#formatMessage('TRACE', message)}`);
    if (error) {
      console.error('Stack:', error.stack);
    }
  }

  step(stepNumber, description) {
    console.log(`\n📍 STEP ${stepNumber}: ${description}`);
  }

  section(title) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`📋 ${title}`);
    console.log(`${'='.repeat(60)}\n`);
  }

  assert(condition, successMsg, failureMsg) {
    if (condition) {
      this.success(`ASSERTION: ${successMsg}`);
    } else {
      this.error(`ASSERTION FAILED: ${failureMsg}`);
    }
  }

  data(label, value) {
    console.log(`📊 ${label}:`, JSON.stringify(value, null, 2));
  }

  executionTime(startTime, endTime = Date.now()) {
    const duration = ((endTime - startTime) / 1000).toFixed(2);
    console.log(`⏱️  Execution Time: ${duration}s`);
  }
}

export const globalLogger = new Logger('Global');

export default Logger;
