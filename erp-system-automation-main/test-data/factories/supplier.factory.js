import { faker } from '@faker-js/faker';
import { saveData } from '../../utils/saveData.js';

/**
 * @typedef {Object} SupplierData
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} phone
 * @property {number} previousAmountDue
 * @property {string} address
 * @property {string} email
 */

/** @returns {SupplierData} */
export function generateSupplierData() {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    phone: '019' + faker.string.numeric(8),
    previousAmountDue: faker.number.int({ min: 1000, max: 10000 }),
    address: faker.location.streetAddress() + ', ' + faker.location.city() + ', Bangladesh',
    email: faker.internet.username().toLowerCase() + '@gmail.com',
  };
}

/** @param {Partial<SupplierData>} supplierData */
export function saveSupplier(supplierData) {
  saveData('supplierData.json', 'suppliers', supplierData);
}
