import { faker } from '@faker-js/faker';
import { saveData } from '../../utils/saveData.js';

/**
 * @typedef {Object} BuyerData
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} email
 * @property {string} phone
 * @property {string} address
 */

/** @returns {BuyerData} */
export function generateBuyerData() {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email().toLowerCase(),
    phone:
      '01' +
      faker.helpers.arrayElement(['3', '4', '5', '6', '7', '8', '9']) +
      faker.string.numeric(8),
    address: faker.lorem.sentence(),
  };
}

/** @param {Partial<BuyerData>} buyerData */
export function saveBuyer(buyerData) {
  saveData('buyerData.json', 'buyers', buyerData);
}
