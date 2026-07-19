import { faker } from '@faker-js/faker';
import { saveData } from '../../utils/saveData.js';

/**
 * @typedef {Object} BankData
 * @property {'Bank'|'Wallet'} type
 * @property {string} name
 */

/**
 * Generates bank/wallet account data with a unique suffix so tests can run
 * concurrently without name collisions ("The name has already been taken"
 * errors) on the shared trial tenant. Note property order matters: `type`
 * is filled before `name` (the type picker must be set first on the form).
 *
 * @param {{ type?: 'Bank'|'Wallet' }} [overrides]
 * @returns {BankData}
 */
export function generateBankData({ type } = {}) {
  const chosenType = type ?? faker.helpers.arrayElement(['Bank', 'Wallet']);
  const uniqueSuffix = faker.string.alphanumeric(6).toLowerCase();
  return {
    type: chosenType,
    name: `${chosenType.toLowerCase()}-${uniqueSuffix}`,
  };
}

/** @param {Partial<BankData>} bankData */
export function saveBank(bankData) {
  saveData('bankData.json', 'banks', bankData);
}
