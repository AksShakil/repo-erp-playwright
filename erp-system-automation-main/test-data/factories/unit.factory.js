import { faker } from '@faker-js/faker';
import { saveData } from '../../utils/saveData.js';

/**
 * @typedef {Object} UnitData
 * @property {string} name
 * @property {string} code
 * @property {string} details
 */

/**
 * Generates unit data with a unique suffix so tests can run concurrently
 * without name collisions ("The name has already been taken" errors) on the
 * shared trial tenant.
 * @returns {UnitData}
 */
export function generateUnitData() {
  const uniqueSuffix = faker.string.alphanumeric(6).toUpperCase();
  return {
    name: `${faker.word.noun()}-U${uniqueSuffix}`,
    code: faker.string.alpha({ length: 3 }).toUpperCase(),
    details: faker.lorem.words(3),
  };
}

/** @param {Partial<UnitData>} unitData */
export function saveUnit(unitData) {
  saveData('unitData.json', 'units', unitData);
}
