import { faker } from '@faker-js/faker';
import { saveData } from '../../utils/saveData.js';

/**
 * @typedef {Object} SaleData
 * @property {string} invoiceNo
 */

/** @returns {SaleData} */
export function generateSaleData() {
  return {
    invoiceNo: faker.string.alphanumeric(6).toUpperCase(),
  };
}

// The sale log entry mixes generated data (invoiceNo) with fixed values the
// test asserted against (product, qty, price, totalAmount, cogsAmount, ...),
// so it doesn't map 1:1 onto SaleData — kept as a free-form record.
/** @param {Record<string, unknown>} saleData */
export function saveSale(saleData) {
  saveData('saleData.json', 'sales', saleData);
}
