import { faker } from '@faker-js/faker';
import { saveData } from '../../utils/saveData.js';

/**
 * @typedef {Object} AreaData
 * @property {string} name
 */

/**
 * Generates area data with a unique suffix so tests can run concurrently
 * without name collisions ("The name has already been taken" errors) on the
 * shared trial tenant.
 * @returns {AreaData}
 */
export function generateAreaData() {
  const uniqueSuffix = faker.string.alphanumeric(6).toUpperCase();
  return {
    name: `${faker.location.city().replace(/\s+/g, '-')}-A${uniqueSuffix}`,
  };
}

/** @param {Partial<AreaData>} areaData */
export function saveArea(areaData) {
  saveData('areaData.json', 'areas', areaData);
}
