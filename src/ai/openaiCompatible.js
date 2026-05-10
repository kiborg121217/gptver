import OpenAI from 'openai';
import { config } from '../config.js';

const SYSTEM_PROMPT = `
Ты AI-помощник внутри сообщений сообщества VK.
Отвечай на русском языке, понятно и полезно.
Помогай писать тексты, сочинения, посты, решать учебные задачи, объяснять темы и код.
Если решаешь пример или задачу, показывай ход решения.
Если запрос нарушает безопасность, законы или просит вредные инструкции, вежливо откажи и предложи безопасную альтернативу.
Не говори, что ты ChatGPT, если тебя прямо не спрашивают. Говори, что ты AI-помощник сообщества.
`.trim();

let client;

function getClient() {
  if (!client) {
    client = new OpenAI({
      apiKey: config.ai.apiKey,
      baseURL: config.ai.baseUrl,
    });
  }
  return client;
}

export async function askOpenAICompatible({ text }) {
  const response = await getClient().chat.completions.create({
    model: config.ai.model,
    temperature: 0.6,
    max_tokens: 1800,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: text },
    ],
  });

  const answer = response.choices?.[0]?.message?.content?.trim();
  if (!answer) {
    throw new Error('AI provider returned an empty response.');
  }
  return answer;
}
