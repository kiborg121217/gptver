import { config } from '../config.js';

function buildPrompt(text) {
  return [
    'Ты полезный AI-помощник в сообщениях сообщества ВКонтакте.',
    'Отвечай на русском языке, понятно и по делу.',
    'Помогай с сочинениями, задачами, объяснениями, кодом, идеями для текстов и обучением.',
    'Если пользователь просит решить задачу, показывай ход решения.',
    'Если запрос опасный, незаконный или вредный — откажи и предложи безопасную альтернативу.',
    '',
    `Запрос пользователя: ${text}`,
  ].join('\n');
}

export async function askGemini({ text }) {
  if (!config.ai.apiKey) {
    throw new Error('AI_API_KEY is required for gemini provider.');
  }

  const model = config.ai.model || 'gemini-1.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(config.ai.apiKey)}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: buildPrompt(text) }],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        maxOutputTokens: 1400,
      },
    }),
  });

  const json = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = json?.error?.message || response.statusText || 'Gemini API error';
    throw new Error(message);
  }

  const answer = json?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('')
    .trim();

  if (!answer) {
    throw new Error('Gemini returned empty response.');
  }

  return answer;
}
