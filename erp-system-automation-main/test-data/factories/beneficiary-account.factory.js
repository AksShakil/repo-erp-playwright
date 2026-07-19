import { faker } from '@faker-js/faker';
import { saveData } from '../../utils/saveData.js';

/**
 * @typedef {Object} BeneficiaryAccountData
 * @property {string} name
 * @property {string} accountNumber
 */

/**
 * Generates beneficiary account data with a unique suffix so tests can run
 * concurrently without collisions ("The account number has already been
 * taken" errors) on the shared trial tenant.
 * @returns {BeneficiaryAccountData}
 */
export function generateBeneficiaryAccountData() {
  const uniqueSuffix = faker.string.alphanumeric(4).toUpperCase();
  return {
    name: `${faker.person.fullName()} BA-${uniqueSuffix}`,
    accountNumber: faker.finance.accountNumber(10),
  };
}

/** @param {Partial<BeneficiaryAccountData> & Record<string, string>} accountData */
export function saveBeneficiaryAccount(accountData) {
  saveData('beneficiaryAccountData.json', 'beneficiaryAccounts', accountData);
}
