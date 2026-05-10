import 'dotenv/config';

function readInt(name, fallback) {
  const value = process.env[name];
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const config = {
  port: readInt('PORT', 3000),
  publicBaseUrl: process.env.PUBLIC_BASE_URL || '',

  vk: {
    groupToken: process.env.VK_GROUP_TOKEN || '',
    confirmationCode: process.env.VK_CONFIRMATION_CODE || '',
    secretKey: process.env.VK_SECRET_KEY || '',
    apiVersion: process.env.VK_API_VERSION || '5.199',
  },

  ai: {
    provider: process.env.AI_PROVIDER || 'mock',
    baseUrl: process.env.AI_BASE_URL || 'https://llm.api.cloud.yandex.net/v1',
    apiKey: process.env.AI_API_KEY || '',
    model: process.env.AI_MODEL || '',
  },

  limits: {
    maxInputChars: readInt('MAX_INPUT_CHARS', 4000),
    maxVkMessageChars: readInt('MAX_VK_MESSAGE_CHARS', 3500),
    rateLimitWindowMs: readInt('RATE_LIMIT_WINDOW_MS', 60_000),
    rateLimitMax: readInt('RATE_LIMIT_MAX', 5),
  },
};

export function validateConfig() {
  const warnings = [];
  const errors = [];

  if (!config.vk.groupToken) warnings.push('VK_GROUP_TOKEN is empty. Bot cannot send messages to VK.');
  if (!config.vk.confirmationCode) warnings.push('VK_CONFIRMATION_CODE is empty. VK Callback confirmation will fail.');

  if (config.ai.provider === 'openai_compatible') {
    if (!config.ai.apiKey) errors.push('AI_API_KEY is required for openai_compatible provider.');
    if (!config.ai.model) errors.push('AI_MODEL is required for openai_compatible provider.');
  }


  if (config.ai.provider === 'gemini') {
    if (!config.ai.apiKey) errors.push('AI_API_KEY is required for gemini provider.');
  }

  return { warnings, errors };
}
