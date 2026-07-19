import { test, expect } from '../../../../utils/fixtures.js';
import { TIMEOUTS } from '../../../../utils/constants.js';
import { generateSupplierData, saveSupplier } from '../../../../test-data/factories/supplier.factory.js';

let lastFilledData = null;

test.afterEach(async ({}, testInfo) => {
    if (testInfo.status === 'passed' && lastFilledData) {
        saveSupplier(lastFilledData);
        lastFilledData = null;
    }
});

test.describe('Supplier management — Edit', () => {

test('TC_05 - Edit supplier and update successfully @regression @supplier', async ({ supplierPage }) => {
    const supplier = generateSupplierData();
    const updatedSupplier = generateSupplierData();

    // Create supplier
    await supplierPage.createEntity({
        firstName: supplier.firstName,
        lastName: supplier.lastName,
        phone: supplier.phone,
        email: supplier.email,
    });

    lastFilledData = {
        firstName: supplier.firstName,
        lastName: supplier.lastName,
        phone: supplier.phone,
        email: supplier.email,
    };

    // Edit and update
    await supplierPage.openEditForm(`${supplier.firstName} ${supplier.lastName}`);
    await supplierPage.fillForm({
        firstName: updatedSupplier.firstName,
        lastName: updatedSupplier.lastName,
        phone: updatedSupplier.phone,
        email: updatedSupplier.email,
        address: updatedSupplier.address,
    });
    await supplierPage.update();
    await expect(supplierPage.successUpdatedAlert).toBeVisible({ timeout: TIMEOUTS.LONG });
});

});
