import { test, expect } from '../../../../../utils/fixtures.js';
import { generateAiPromptData } from '../../../../../test-data/factories/ai-prompt.factory.js';

test.describe('AI Prompts', () => {

  test('TC_01 - Save an AI prompt for the default selected module @smoke @ai-prompts', async ({ aiPromptsPage }) => {
    const { promptText } = generateAiPromptData();

    await aiPromptsPage.savePrompt(promptText);
    await expect(aiPromptsPage.successSavedAlert).toBeVisible();
  });

  test('TC_02 - Save an AI prompt for a randomly selected module @regression @ai-prompts', async ({ aiPromptsPage }) => {
    const { promptText } = generateAiPromptData();

    const chosenModule = await aiPromptsPage.savePromptForRandomModule(promptText);
    console.log('Saved AI prompt for module:', chosenModule);

    await expect(aiPromptsPage.successSavedAlert).toBeVisible();
  });

});
