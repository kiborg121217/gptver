import { config } from '../config.js';
import { askMockAI } from './mock.js';
import { askOpenAICompatible } from './openaiCompatible.js';
import { askGemini } from './gemini.js';

export async function askAI({ text, userId }) {
  switch (config.ai.provider) {
    case 'mock':
      return askMockAI({ text, userId });
    case 'openai_compatible':
      return askOpenAICompatible({ text, userId });
    case 'gemini':
      return askGemini({ text, userId });
    default:
      throw new Error(`Unknown AI_PROVIDER: ${config.ai.provider}`);
  }
}
