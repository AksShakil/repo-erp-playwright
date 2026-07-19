import { faker } from '@faker-js/faker';

/**
 * @typedef {Object} AiPromptData
 * @property {string} promptText
 */

/**
 * Generates a unique AI prompt note so repeated runs never write an
 * identical prompt on the shared trial tenant.
 * @returns {AiPromptData}
 */
export function generateAiPromptData() {
  return {
    promptText: `AI prompt note - ${faker.lorem.sentence()} (${faker.string.alphanumeric(6)})`,
  };
}
