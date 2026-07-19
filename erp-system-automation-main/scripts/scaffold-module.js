#!/usr/bin/env node
/**
 * Scaffolds a new CRUD module following the DRY BaseCRUDPage pattern
 * (see unit/warehouse): a thin page object that only declares its form
 * fields, fixture-based specs, a faker factory, and automatic registration
 * of the page-object fixture in utils/fixtures.js.
 *
 * Usage:
 *   npm run scaffold:module                  # fully interactive
 *   npm run scaffold:module -- warehouse     # module name as an argument
 *   node scripts/scaffold-module.js warehouse
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline/promises';
import * as prettier from 'prettier';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = async (question, fallback = '') => {
  const answer = (
    await rl.question(fallback ? `${question} [${fallback}]: ` : `${question}: `)
  ).trim();
  return answer || fallback;
};
const askYesNo = async (question, fallback = 'y') => {
  const answer = await ask(`${question} (y/n)`, fallback);
  return /^y/i.test(answer);
};

// --- name-casing helpers -------------------------------------------------

function toWords(str) {
  return str
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(new RegExp('[\\s_/,-]+'))
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}

function toPascalCase(str) {
  return toWords(str)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join('');
}

function toCamelCase(str) {
  const pascal = toPascalCase(str);
  return pascal ? pascal[0].toLowerCase() + pascal.slice(1) : pascal;
}

function toKebabCase(str) {
  return toWords(str).join('-');
}

/** Human-readable label for prompts/comments, e.g. "first_name" → "First Name". */
function toLabel(str) {
  return toWords(str)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ');
}

const KEBAB_RE = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

// --- form field parsing ----------------------------------------------------

/**
 * The type registry. Each entry describes how a field is rendered and driven:
 *  - `widget`  : how the page object interacts with it
 *      'input'    → plain text box, registered with a locator (fillForm uses clearAndFillInput)
 *      'textarea' → multi-line box, same as input
 *      'date'     → date-picker, custom fill handler via BasePage.fillDate()
 *      'select'   → dropdown, custom fill handler via a select<Field>() method
 *  - `jsType`  : the JSDoc type used in the factory typedef
 *  - `faker`   : the faker expression used to generate a value in the factory
 *
 * Select fields carry a boolean in the generated data ("should I pick a random
 * option?"), so their jsType is boolean and faker value is `true`.
 */
const FIELD_TYPES = {
  text: { widget: 'input', jsType: 'string', faker: 'faker.lorem.words(2)' },
  textarea: { widget: 'textarea', jsType: 'string', faker: 'faker.lorem.sentence()' },
  number: { widget: 'input', jsType: 'number', faker: 'faker.number.int({ min: 1000, max: 10000 })' },
  date: { widget: 'date', jsType: 'string', faker: "faker.date.recent().toISOString().split('T')[0]" },
  select: { widget: 'select', jsType: 'boolean', faker: 'true' },
  email: { widget: 'input', jsType: 'string', faker: 'faker.internet.email().toLowerCase()' },
  phone: {
    widget: 'input',
    jsType: 'string',
    faker: "'01' + faker.helpers.arrayElement(['3', '4', '5', '6', '7', '8', '9']) + faker.string.numeric(8)",
  },
  address: { widget: 'input', jsType: 'string', faker: 'faker.location.streetAddress()' },
  firstName: { widget: 'input', jsType: 'string', faker: 'faker.person.firstName()' },
  lastName: { widget: 'input', jsType: 'string', faker: 'faker.person.lastName()' },
  code: { widget: 'input', jsType: 'string', faker: 'faker.string.alpha({ length: 3 }).toUpperCase()' },
};

/** Friendly aliases people are likely to type → canonical registry keys. */
const TYPE_ALIASES = {
  string: 'text',
  input: 'text',
  multiline: 'textarea',
  longtext: 'textarea',
  note: 'textarea',
  notes: 'textarea',
  datetime: 'date',
  datepicker: 'date',
  selectbox: 'select',
  dropdown: 'select',
  combobox: 'select',
  int: 'number',
  integer: 'number',
  decimal: 'number',
  amount: 'number',
  money: 'number',
  mobile: 'phone',
  cell: 'phone',
  firstname: 'firstName',
  lastname: 'lastName',
};

/** Resolve an explicitly-typed token (after `:`) to a registry key, or null. */
function resolveExplicitType(token) {
  if (!token) return null;
  const t = token.toLowerCase();
  const canonical = TYPE_ALIASES[t] || t;
  return FIELD_TYPES[canonical] ? canonical : null;
}

/** Best-effort guess of a field's type from its name when none is given. */
function inferFieldType(camelKey) {
  const k = camelKey.toLowerCase();
  if (k === 'firstname') return 'firstName';
  if (k === 'lastname') return 'lastName';
  if (k === 'code') return 'code';
  if (k.includes('email')) return 'email';
  if (k.includes('phone') || k.includes('mobile')) return 'phone';
  if (k.includes('address')) return 'address';
  if (k.includes('date')) return 'date';
  if (['note', 'description', 'remark', 'comment', 'detail', 'message'].some((s) => k.includes(s)))
    return 'textarea';
  if (['type', 'status', 'category', 'method', 'area', 'group', 'role'].some((s) => k.endsWith(s)))
    return 'select';
  if (
    ['amount', 'balance', 'limit', 'price', 'quantity', 'qty', 'due', 'stock', 'count', 'total'].some(
      (s) => k.includes(s)
    )
  )
    return 'number';
  return 'text';
}

/**
 * @returns {{key: string, pascal: string, testId: string, label: string,
 *   type: string, widget: string, faker: string, jsType: string}[]}
 */
function parseFields(rawInput) {
  const entries = rawInput
    ? rawInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : ['name'];

  return entries.map((entry) => {
    const [namePart, explicitToken] = entry.split(':').map((s) => s && s.trim());
    const key = toCamelCase(namePart);
    const type = resolveExplicitType(explicitToken) || inferFieldType(key);
    const def = FIELD_TYPES[type];
    return {
      key,
      pascal: toPascalCase(namePart),
      testId: toKebabCase(namePart),
      label: toLabel(namePart),
      type,
      widget: def.widget,
      faker: def.faker,
      jsType: def.jsType,
    };
  });
}

/** Row-lookup expression (search/edit/delete) built from whatever fields exist. */
function rowNameExpr(fields, varName) {
  if (fields.some((f) => f.key === 'name')) return `${varName}.name`;
  const hasFirst = fields.some((f) => f.key === 'firstName');
  const hasLast = fields.some((f) => f.key === 'lastName');
  if (hasFirst && hasLast) return '`${' + varName + '.firstName} ${' + varName + '.lastName}`';
  // A select/date value is a boolean/ISO string, not a visible row label — prefer
  // a plain text field to identify the row.
  const nameField =
    fields.find((f) => f.widget === 'input' && f.jsType === 'string') || fields[0];
  return `${varName}.${nameField.key}`;
}

// --- file writing ----------------------------------------------------------

const created = [];
const updated = [];

async function formatWith(filePath, content) {
  const config = (await prettier.resolveConfig(filePath)) || {};
  return prettier.format(content, { ...config, filepath: filePath });
}

async function writeFileIfAbsent(filePath, content) {
  const rel = path.relative(root, filePath);
  if (fs.existsSync(filePath)) {
    console.log(`  ! skipped (already exists): ${rel}`);
    return false;
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, await formatWith(filePath, content));
  created.push(rel);
  console.log(`  + created: ${rel}`);
  return true;
}

// --- fixture auto-registration ----------------------------------------------

/**
 * Inject the new page object into utils/fixtures.js:
 *  1. an import line, appended after the last `../pages/...` import
 *  2. a `<camel>Page: modulePageFixture(<Pascal>Page),` entry, appended
 *     inside the `export const test = base.extend({ ... })` block.
 * Both edits are idempotent — an already-registered fixture is left alone.
 */
async function registerFixture(camelName, PascalName, pageImportPath) {
  const fixturesPath = path.join(root, 'utils', 'fixtures.js');
  const rel = path.relative(root, fixturesPath);
  const importLine = `import { ${PascalName}Page } from '${pageImportPath}';`;
  const fixtureEntry = `  ${camelName}Page: modulePageFixture(${PascalName}Page),`;

  if (!fs.existsSync(fixturesPath)) {
    console.error(`  ⛔ ${rel} not found — register the fixture manually:\n     ${importLine}\n   ${fixtureEntry}`);
    return false;
  }

  let src = fs.readFileSync(fixturesPath, 'utf-8');

  if (new RegExp(`\\b${camelName}Page\\s*:`).test(src)) {
    console.log(`  ! skipped (fixture "${camelName}Page" already registered): ${rel}`);
    return false;
  }

  // 1. Import — after the last page-object import (fall back to the last import).
  if (!src.includes(importLine)) {
    const importRe = /^import\s+\{[^}]+\}\s+from\s+'\.\.\/pages\/[^']+';$/gm;
    const anchors = [...src.matchAll(importRe)];
    const anchor = anchors.at(-1) || [...src.matchAll(/^import .+;$/gm)].at(-1);
    if (!anchor) {
      console.error(`  ⛔ Could not find an import anchor in ${rel} — add manually:\n     ${importLine}`);
      return false;
    }
    const insertAt = anchor.index + anchor[0].length;
    src = src.slice(0, insertAt) + `\n${importLine}` + src.slice(insertAt);
  }

  // 2. Fixture entry — just before the closing `});` of base.extend({ ... }).
  const extendRe = /(export const test = base\.extend\(\{[\s\S]*?)(\n\}\);)/;
  if (!extendRe.test(src)) {
    console.error(
      `  ⛔ Could not find the base.extend({...}) block in ${rel} — add manually:\n   ${fixtureEntry}`
    );
    return false;
  }
  src = src.replace(extendRe, (_m, body, close) => `${body}\n${fixtureEntry}${close}`);

  fs.writeFileSync(fixturesPath, await formatWith(fixturesPath, src));
  updated.push(rel);
  console.log(`  ~ updated: ${rel} (registered "${camelName}Page" fixture)`);
  return true;
}

// --- main --------------------------------------------------------------------

async function main() {
  console.log('\n🧱  Scaffolding a new CRUD module (BaseCRUDPage + fixtures pattern, like unit/warehouse).\n');

  // 1. Module name --------------------------------------------------------
  const argName = process.argv[2];
  const kebabName = (
    argName ||
    (await ask('Enter the module name (singular, kebab-case; e.g. "warehouse" or "stock-item")'))
  )
    .trim()
    .toLowerCase();

  if (!kebabName) {
    console.error('⛔ Module name is required. Usage: node scripts/scaffold-module.js <module-name>');
    process.exit(1);
  }
  if (!KEBAB_RE.test(kebabName)) {
    console.error(
      `⛔ Invalid module name "${kebabName}" — use lowercase kebab-case (e.g. "warehouse", "stock-item").`
    );
    process.exit(1);
  }

  const defaultPlural = kebabName.endsWith('s') ? kebabName : `${kebabName}s`;
  const pluralKebab = await ask('Plural form (used in sidebar names/test-ids)', defaultPlural);
  const entityName = toLabel(kebabName);
  const PascalName = toPascalCase(kebabName);
  const camelName = toCamelCase(kebabName);
  const pluralCamel = toCamelCase(pluralKebab);
  const pluralLabel = toLabel(pluralKebab);

  // 2. Base class / group --------------------------------------------------
  console.log(
    [
      '',
      '📁  Where does this module live?',
      '     1) System Administration › Managements  → extends ManagementPage (unit, warehouse, ...)',
      '     2) Peoples                              → extends PeoplesPage (supplier, client)',
      '     3) Other / custom sidebar location      → extends BaseCRUDPage directly',
    ].join('\n')
  );
  const baseChoice = await ask('Choose 1, 2 or 3', '1');
  const kind = { 1: 'management', 2: 'peoples', 3: 'crud' }[baseChoice] || 'management';

  let groupKebab;
  if (kind === 'management') groupKebab = 'system-administration/managements';
  else if (kind === 'peoples') groupKebab = 'peoples';
  else {
    groupKebab = (
      await ask('Group folder under pages/modules & tests/modules (empty for top-level)', '')
    )
      .trim()
      .toLowerCase();
    if (groupKebab && !groupKebab.split('/').every((seg) => KEBAB_RE.test(seg))) {
      console.error(
        `⛔ Invalid group "${groupKebab}" — each segment must be lowercase kebab-case (e.g. "system-administration/managements").`
      );
      process.exit(1);
    }
  }

  const groupDepth = groupKebab ? groupKebab.split('/').length : 0;
  const groupPath = groupKebab ? `${groupKebab}/` : '';
  const pageFile = path.join(root, 'pages', 'modules', groupKebab, kebabName, `${kebabName}.page.js`);

  if (fs.existsSync(pageFile)) {
    console.error(
      `\n⛔ Module "${kebabName}" already exists → ${path.relative(root, pageFile)}\n   Pick a different name or delete the existing module first.`
    );
    process.exit(1);
  }

  // 3. Form fields -----------------------------------------------------------
  console.log(
    [
      '',
      '📝  Separate the form fields with commas. Each field is "name:type" —',
      '    if no type is given, it is inferred from the name.',
      '',
      '    Types: text (default), textarea, number, date, select, email, phone, address',
      '',
      '    Example: code, details:textarea, party_type:select, join_date:date, opening_balance:number',
      '',
      kind === 'management'
        ? '    Note: the mandatory "name" field is pre-registered by ManagementPage — only list the extras.'
        : '    Leave empty to create just a single default "name" field.',
    ].join('\n')
  );
  const fieldsInput = await ask('Form fields', '');
  const fields = parseFields(fieldsInput);

  // ManagementPage pre-registers `name`: keep it out of the page object but
  // always present in the factory (createEntity/searchRow identify rows by it).
  const pageFields = kind === 'management' ? fields.filter((f) => f.key !== 'name') : fields;
  const factoryFields =
    kind === 'management' && !fields.some((f) => f.key === 'name')
      ? [
          { key: 'name', pascal: 'Name', testId: `${kebabName}-name`, label: `${entityName} Name`, type: 'text', widget: 'input', faker: '', jsType: 'string' },
          ...fields,
        ]
      : fields;

  console.log('\n✅  Parsed fields:');
  for (const f of factoryFields) {
    const origin = kind === 'management' && f.key === 'name' ? ' (pre-registered by ManagementPage)' : '';
    console.log(`     • ${f.label.padEnd(20)} → type: ${f.type} (widget: ${f.widget})${origin}`);
  }
  console.log('');

  // The "form is open" field for non-management modules.
  const primaryField = pageFields.find((f) => f.widget !== 'select') || pageFields[0];

  // 4. Base-class config -------------------------------------------------------
  let superBlock;
  let baseImport;
  if (kind === 'management') {
    const linkName = await ask(
      'Sidebar module link accessible name (icon title + text)',
      `${pluralLabel} ${pluralLabel}`
    );
    const nameFieldTestId = await ask('data-testid of the mandatory name input', `${kebabName}-name`);
    baseImport = `import { ManagementPage } from '../management-base.page.js';`;
    superBlock = `    super(page, {
      entityName: '${entityName}',
      linkName: '${linkName}',
      nameFieldTestId: '${nameFieldTestId}',
    });`;
  } else if (kind === 'peoples') {
    const submenuTestId = await ask('Peoples sidebar submenu test-id', `sidebar-submenu-${pluralKebab}`);
    const formReadyTestId = await ask(
      'data-testid of a mandatory form input (doubles as the "form is open" signal)',
      primaryField ? primaryField.testId : 'first-name'
    );
    baseImport = `import { PeoplesPage } from '../peoples-base.page.js';`;
    superBlock = `    super(page, {
      entityName: '${entityName}',
      submenuTestId: '${submenuTestId}',
      formReadyTestId: '${formReadyTestId}',
    });`;
  } else {
    const menuTestId = await ask('Top-level sidebar menu test-id', 'sidebar-menu-');
    const submenuTestId = await ask('Sidebar submenu test-id', 'sidebar-submenu-');
    const linkName = await ask(
      'Third-level module link accessible name (empty if the submenu opens the module directly)',
      ''
    );
    const formReadyTestId = await ask(
      'data-testid of a mandatory form input (doubles as the "form is open" signal)',
      primaryField ? primaryField.testId : `${kebabName}-name`
    );
    baseImport = `import { BaseCRUDPage } from '${'../'.repeat(2 + groupDepth)}crud-base.page.js';`;
    superBlock = `    super(page, {
      entityName: '${entityName}',
      nav: {
        menuTestId: '${menuTestId}',
        submenuTestId: '${submenuTestId}',${linkName ? `\n        linkName: '${linkName}',` : ''}
      },
      formReadyTestId: '${formReadyTestId}',
    });`;
  }

  const wantsBeforeSave = await askYesNo(
    'Does creating a new entity need extra pre-save steps (map picker, mandatory dropdown, ...)?',
    'n'
  );
  const wantsEdit = await askYesNo('Create the Edit & Status spec too?', 'y');
  const wantsDelete = await askYesNo('Create the Delete spec too?', 'y');

  rl.close();

  console.log(`\n🚀  Scaffolding the "${kebabName}" module...\n`);

  // 5. Page object ---------------------------------------------------------------
  const inputLikeFields = pageFields.filter((f) => f.widget !== 'select');
  const selectFields = pageFields.filter((f) => f.widget === 'select');

  const locatorLines = [
    ...inputLikeFields.map((f) => {
      const note = f.widget === 'date' ? ' // date-picker' : f.widget === 'textarea' ? ' // textarea' : '';
      return `    this.txt${f.pascal} = page.getByTestId('${f.testId}');${note}`;
    }),
    ...(selectFields.length
      ? [
          '',
          "    // Dropdowns — TODO: confirm each trigger. Some open via getByText('Select ...'),",
          '    // others via a getByTestId. Both variants are shown; keep the one that matches.',
          ...selectFields.map(
            (f) =>
              `    this.${f.key}Dropdown = page.getByText('Select ${f.label}');\n` +
              `    // this.${f.key}Dropdown = page.getByTestId('${f.testId}');`
          ),
        ]
      : []),
  ].join('\n');

  const registryLines = pageFields
    .map((f) => {
      if (f.widget === 'select')
        return `    this.formFields.${f.key} = { label: '${f.label}', fill: () => this.select${f.pascal}() };`;
      if (f.widget === 'date')
        return `    this.formFields.${f.key} = { label: '${f.label}', fill: (value) => this.fillDate(this.txt${f.pascal}, value, '${f.label}') };`;
      return `    this.formFields.${f.key} = { locator: this.txt${f.pascal}, label: '${f.label}' };`;
    })
    .join('\n');

  const selectMethods = selectFields
    .map(
      (f) => `
  async select${f.pascal}() {
    // Optional by default — skip cleanly if no options are seeded in this env
    const option = await this.selectRandomDropdownOption(this.${f.key}Dropdown, '${f.label}', {
      required: false,
    });
    if (!option) return;
    await option.click();
  }`
    )
    .join('\n');

  const beforeSaveStub = wantsBeforeSave
    ? `

  /**
   * TODO: steps required between fillForm and save when creating a new
   * ${kebabName} (map picker, mandatory dropdown, ...). See warehouse.page.js
   * for a real example.
   */
  async beforeSaveNewEntity() {
    // await clickRandomMapLocation(this.page, { logger: this.logger });
  }`
    : '';

  const registryComment =
    kind === 'management'
      ? '    // Registry consumed by BaseCRUDPage.fillForm\n    // (`name` is pre-registered by ManagementPage)'
      : '    // Registry consumed by BaseCRUDPage.fillForm';

  const baseClassName = { management: 'ManagementPage', peoples: 'PeoplesPage', crud: 'BaseCRUDPage' }[kind];

  await writeFileIfAbsent(
    pageFile,
    `${baseImport}

/**
 * ${pluralLabel} module — everything table/modal/CRUD related lives in the
 * shared ${baseClassName}; only the ${kebabName}-specific form fields are
 * declared here.
 */
export class ${PascalName}Page extends ${baseClassName} {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
${superBlock}

    // Form fields — TODO: confirm these test-ids match the real form
${locatorLines}

${registryComment}
${registryLines}
  }
${selectMethods}${beforeSaveStub}
}

export default ${PascalName}Page;
`
  );

  // 6. Factory ---------------------------------------------------------------
  const factoryFile = path.join(root, 'test-data', 'factories', `${kebabName}.factory.js`);
  const dataFileName = `${camelName}Data.json`;
  const hasNameField = factoryFields.some((f) => f.key === 'name');

  const typedefProps = factoryFields
    .map((f) => {
      // Select fields carry a "pick a random option?" boolean — optional, since
      // a caller may skip the dropdown entirely.
      const name = f.widget === 'select' ? `[${f.key}]` : f.key;
      return ` * @property {${f.jsType}} ${name}`;
    })
    .join('\n');

  const generateFieldsBody = factoryFields
    .map((f) => {
      if (f.key === 'name')
        return '    name: `${faker.word.noun()}-' + PascalName[0] + '${uniqueSuffix}`,';
      return `    ${f.key}: ${f.faker},`;
    })
    .join('\n');
  const uniqueSuffixLine = hasNameField
    ? "  const uniqueSuffix = faker.string.alphanumeric(6).toUpperCase();\n"
    : '';
  const uniqueDoc = hasNameField
    ? `/**
 * Generates ${kebabName} data with a unique suffix so tests can run concurrently
 * without name collisions ("The name has already been taken" errors) on the
 * shared trial tenant.
 * @returns {${PascalName}Data}
 */`
    : `/** @returns {${PascalName}Data} */`;

  await writeFileIfAbsent(
    factoryFile,
    `import { faker } from '@faker-js/faker';
import { saveData } from '../../utils/saveData.js';

/**
 * @typedef {Object} ${PascalName}Data
${typedefProps}
 */

${uniqueDoc}
export function generate${PascalName}Data() {
${uniqueSuffixLine}  return {
${generateFieldsBody}
  };
}

/** @param {Partial<${PascalName}Data>} ${camelName}Data */
export function save${PascalName}(${camelName}Data) {
  saveData('${dataFileName}', '${pluralCamel}', ${camelName}Data);
}
`
  );

  // 7. Specs -------------------------------------------------------------------
  const testsDir = path.join(root, 'tests', 'modules', groupKebab, kebabName);
  const rootUps = '../'.repeat(3 + groupDepth); // tests/modules/<group?>/<name>/ → repo root
  const rowExpr = rowNameExpr(factoryFields, camelName);
  const renameField =
    factoryFields.find((f) => f.key === 'name') ||
    factoryFields.find((f) => f.widget === 'input' && f.jsType === 'string') ||
    factoryFields[0];

  const specHeader = `import { test, expect } from '${rootUps}utils/fixtures.js';
import { generate${PascalName}Data, save${PascalName} } from '${rootUps}test-data/factories/${kebabName}.factory.js';

let lastFilledData = null;

// Automatically persists ${kebabName} data after every passed test
test.afterEach(async ({}, testInfo) => {
  if (testInfo.status === 'passed' && lastFilledData) {
    save${PascalName}(lastFilledData);
    lastFilledData = null;
  }
});
`;

  const duplicateNameTest = hasNameField
    ? `
  test('TC_03 - Reject a duplicate ${kebabName} name with a validation error @regression @${kebabName}', async ({ ${camelName}Page }) => {
    const ${camelName} = generate${PascalName}Data();

    // First creation succeeds
    await ${camelName}Page.createEntity(${camelName});
    await ${camelName}Page.dismissSuccessAlert('saved');

    // Second creation with the same name must be rejected
    await ${camelName}Page.openAddModal();
    await ${camelName}Page.fillForm({ ...generate${PascalName}Data(), name: ${camelName}.name });${
        wantsBeforeSave ? `\n    await ${camelName}Page.beforeSaveNewEntity();` : ''
      }
    await ${camelName}Page.save();
    await expect(${camelName}Page.duplicateNameError).toBeVisible();

    lastFilledData = ${camelName};
  });
`
    : '';

  await writeFileIfAbsent(
    path.join(testsDir, `${kebabName}-create.spec.js`),
    `${specHeader}
test.describe('${entityName} management — Create', () => {

  test('TC_01 - Open add ${kebabName} modal and cancel without filling anything @regression @${kebabName}', async ({ ${camelName}Page }) => {
    await ${camelName}Page.openAddModal();
    await ${camelName}Page.closeModalBtn.click();
    await expect(${camelName}Page.formReadyField).toBeHidden();
  });

  test('TC_02 - Create ${kebabName} with all fields @smoke @${kebabName}', async ({ page, ${camelName}Page }) => {
    const ${camelName} = generate${PascalName}Data();

    await ${camelName}Page.createEntity(${camelName});

    // Verify the created ${kebabName} actually appears in the table
    await ${camelName}Page.dismissSuccessAlert('saved');
    await ${camelName}Page.searchRow(${rowExpr});
    await expect(page.getByRole('row', { name: ${rowExpr} }).first()).toBeVisible();

    lastFilledData = ${camelName};
  });
${duplicateNameTest}
});
`
  );

  if (wantsEdit) {
    await writeFileIfAbsent(
      path.join(testsDir, `${kebabName}-edit.spec.js`),
      `${specHeader}
test.describe('${entityName} management — Edit & Status', () => {

  test('TC_01 - Edit a created ${kebabName} and verify the update in the table @smoke @${kebabName}', async ({ page, ${camelName}Page }) => {
    const ${camelName} = generate${PascalName}Data();
    const updated = generate${PascalName}Data();
    await ${camelName}Page.createEntity(${camelName});

    // Target the row we just created (deterministic, parallel-safe) instead
    // of mutating a random pre-existing row
    await ${camelName}Page.searchRow(${rowExpr});
    await ${camelName}Page.openEditForm(${rowExpr});
    await ${camelName}Page.fillForm({ ${renameField.key}: updated.${renameField.key} });
    await ${camelName}Page.update();
    await expect(${camelName}Page.successUpdatedAlert).toBeVisible();

    // Verify the change is reflected in the list
    await ${camelName}Page.dismissSuccessAlert('updated');
    await ${camelName}Page.searchRow(updated.${renameField.key});
    await expect(page.getByRole('row', { name: updated.${renameField.key} }).first()).toBeVisible();

    lastFilledData = { ...${camelName}, ${renameField.key}: updated.${renameField.key} };
  });

  test('TC_02 - Toggle the status of a created ${kebabName} @regression @${kebabName}', async ({ ${camelName}Page }) => {
    const ${camelName} = generate${PascalName}Data();
    await ${camelName}Page.createEntity(${camelName});

    await ${camelName}Page.searchRow(${rowExpr});
    await ${camelName}Page.toggleRowStatus(${rowExpr});
    await expect(${camelName}Page.successUpdatedAlert).toBeVisible();

    lastFilledData = ${camelName};
  });

});
`
    );
  }

  if (wantsDelete) {
    await writeFileIfAbsent(
      path.join(testsDir, `${kebabName}-delete.spec.js`),
      `import { test, expect } from '${rootUps}utils/fixtures.js';
import { generate${PascalName}Data } from '${rootUps}test-data/factories/${kebabName}.factory.js';

test.describe('${entityName} management — Delete', () => {

  test('TC_01 - Delete a created ${kebabName} via row action with confirmation code @smoke @${kebabName}', async ({ page, ${camelName}Page }) => {
    const ${camelName} = generate${PascalName}Data();
    await ${camelName}Page.createEntity(${camelName});

    // Delete the row this test created (deterministic, parallel-safe)
    // using the shared copy-the-code confirmation flow
    await ${camelName}Page.searchRow(${rowExpr});
    await ${camelName}Page.deleteRow(${rowExpr});
    await expect(${camelName}Page.successDeletedAlert).toBeVisible();

    // Verify the row is gone from the list
    await ${camelName}Page.dismissSuccessAlert('deleted');
    await ${camelName}Page.searchRow(${rowExpr});
    await expect(page.getByRole('row', { name: ${rowExpr} })).toBeHidden();
  });

  test('TC_02 - Delete a created ${kebabName} via checkbox selection (bulk delete) @regression @${kebabName}', async ({ page, ${camelName}Page }) => {
    const ${camelName} = generate${PascalName}Data();
    await ${camelName}Page.createEntity(${camelName});

    await ${camelName}Page.searchRow(${rowExpr});
    await ${camelName}Page.bulkDeleteRow(${rowExpr});
    await expect(${camelName}Page.bulkDeleteSuccessAlert).toBeVisible();

    // Verify the row is gone from the list
    await ${camelName}Page.searchRow(${rowExpr});
    await expect(page.getByRole('row', { name: ${rowExpr} })).toBeHidden();
  });

});
`
    );
  }

  // 8. Auto-register the fixture --------------------------------------------------
  await registerFixture(
    camelName,
    PascalName,
    `../pages/modules/${groupPath}${kebabName}/${kebabName}.page.js`
  );

  // 9. Register the generated data file in .gitignore -------------------------------
  const gitignorePath = path.join(root, '.gitignore');
  if (fs.existsSync(gitignorePath)) {
    const gitignore = fs.readFileSync(gitignorePath, 'utf-8');
    const ignoreLine = `data/${dataFileName}`;
    if (!gitignore.includes(ignoreLine)) {
      fs.writeFileSync(gitignorePath, `${gitignore.replace(/\n*$/, '\n')}${ignoreLine}\n`);
      updated.push('.gitignore');
      console.log(`  ~ updated: .gitignore (${ignoreLine})`);
    }
  }

  // 10. Summary -------------------------------------------------------------------
  console.log('\n📦  Summary');
  for (const f of created) console.log(`   created  ${f}`);
  for (const f of updated) console.log(`   updated  ${f}`);

  console.log('\n✅  Done! Next steps:');
  console.log(
    `  1. Confirm the sidebar navigation config and form test-ids → pages/modules/${groupPath}${kebabName}/${kebabName}.page.js`
  );
  const selectCount = pageFields.filter((f) => f.widget === 'select').length;
  const dateCount = pageFields.filter((f) => f.widget === 'date').length;
  if (selectCount) {
    console.log(
      `  2. Confirm the trigger for ${selectCount} dropdown(s) (getByText 'Select ...' or getByTestId) — both variants are commented in the page file`
    );
  }
  if (dateCount) {
    console.log(
      `  3. Verify the locator for ${dateCount} date field(s) (some pickers need '[data-test="dp-input"]')`
    );
  }
  if (wantsBeforeSave) {
    console.log(`  4. Implement beforeSaveNewEntity() — see warehouse.page.js for the map-picker example`);
  }
  console.log(`  5. Review the factory's faker values → test-data/factories/${kebabName}.factory.js`);
  console.log(`\n▶️  Run this module's tests once the test-ids are set:`);
  console.log(`     npx playwright test --grep @${kebabName}`);
  console.log(`     npx playwright test --grep @${kebabName} --headed   # watch it in the browser`);
  console.log(`     npx playwright test --grep @${kebabName} --ui       # step through in UI mode`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
