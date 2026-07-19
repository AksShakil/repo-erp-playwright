import { faker } from '@faker-js/faker';
import { saveData } from '../../utils/saveData.js';

/**
 * @typedef {Object} ClientData
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} phone
 * @property {string} email
 * @property {number} previousAmountDue
 * @property {number} creditDueLimit
 * @property {string} address
 * @property {boolean} [selectPartyType]
 * @property {boolean} [selectArea]
 */

/** @returns {ClientData} */
export function generateClientData() {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    phone: '018' + faker.string.numeric(8),
    email: faker.internet.email().toLowerCase(),
    previousAmountDue: faker.number.int({ min: 1000, max: 10000 }),
    creditDueLimit: faker.number.int({ min: 1000, max: 10000 }),
    address: faker.location.streetAddress(),
  };
}

/** @param {Partial<ClientData>} clientData */
export function saveClient(clientData) {
  saveData('clientData.json', 'clients', clientData);
}
