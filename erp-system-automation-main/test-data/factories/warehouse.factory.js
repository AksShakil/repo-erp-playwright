import { faker } from '@faker-js/faker';
import { saveData } from '../../utils/saveData.js';

/**
 * @typedef {Object} WarehouseData
 * @property {string} name
 * @property {string} email
 * @property {string} phone
 */

const BD_PHONE_PREFIXES = ['013', '014', '015', '016', '017', '018', '019'];

/**
 * Generates warehouse data with a unique suffix so tests can run
 * concurrently without name collisions on the shared trial tenant.
 * @returns {WarehouseData}
 */
export function generateWarehouseData() {
  const uniqueSuffix = faker.string.alphanumeric(6).toUpperCase();
  return {
    name: `${faker.company.name()} WH-${uniqueSuffix}`,
    email: faker.internet.username().toLowerCase() + '@gmail.com',
    phone: faker.helpers.arrayElement(BD_PHONE_PREFIXES) + faker.string.numeric(8),
  };
}

/** @param {Partial<WarehouseData>} warehouseData */
export function saveWarehouse(warehouseData) {
  saveData('warehouseData.json', 'warehouses', warehouseData);
}
