import { faker } from '@faker-js/faker';

/**
 * @typedef {Object} CompanyInfoData
 * @property {string} companyName
 * @property {string} shortName
 */

/**
 * @typedef {Object} ContactInfoData
 * @property {string} phone1
 * @property {string} phone2
 * @property {string} proprietorName
 * @property {string} primaryEmail
 * @property {string} secondaryEmail
 */

const BD_PHONE_PREFIXES = ['013', '014', '015', '016', '017', '018', '019'];

function generatePhone() {
  return faker.helpers.arrayElement(BD_PHONE_PREFIXES) + faker.string.numeric(8);
}

/** @returns {CompanyInfoData} */
export function generateCompanyInfoData() {
  return {
    companyName: faker.company.name(),
    shortName: faker.string.alpha({ length: 2, casing: 'upper' }),
  };
}

/** @returns {ContactInfoData} */
export function generateContactInfoData() {
  return {
    phone1: generatePhone(),
    phone2: generatePhone(),
    proprietorName: faker.person.fullName(),
    primaryEmail: faker.internet.email().toLowerCase(),
    secondaryEmail: faker.internet.email().toLowerCase(),
  };
}
