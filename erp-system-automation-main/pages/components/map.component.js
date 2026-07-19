import { expect } from '@playwright/test';
import { faker } from '@faker-js/faker';
import { TIMEOUTS } from '../../utils/constants.js';

/**
 * Shared map-location picker used by every form embedding the `#map` widget
 * (Warehouses, General Settings, ...).
 *
 * Clicks a random point inside the map using locator-relative coordinates
 * (auto-waits for actionability) with a 10px inset so the click never lands
 * on the map edge controls.
 *
 * @param {import('@playwright/test').Page} page
 * @param {{ logger?: import('../../utils/logger.js').Logger }} [opts]
 * @returns {Promise<{x: number, y: number} | null>} the clicked offset, or null if the box was unavailable
 */
export async function clickRandomMapLocation(page, { logger } = {}) {
  const map = page.locator('#map');
  await expect(map, 'Map should be visible').toBeVisible({ timeout: TIMEOUTS.LONG });

  const mapBox = await map.boundingBox();
  if (!mapBox) {
    logger?.warning('Map bounding box unavailable — clicking map centre');
    await map.click();
    return null;
  }

  const position = {
    x: faker.number.int({ min: 10, max: Math.floor(mapBox.width) - 10 }),
    y: faker.number.int({ min: 10, max: Math.floor(mapBox.height) - 10 }),
  };
  await map.click({ position });
  logger?.info(`✓ Clicked map location at offset (${position.x}, ${position.y})`);
  return position;
}
