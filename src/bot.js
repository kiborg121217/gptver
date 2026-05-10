import { askAI } from './ai/index.js';
import { config } from './config.js';
import { sendVkMessage } from './vk.js';
import { checkRateLimit } from './utils/rateLimit.js';
import { normalizeText, truncateText } from './utils/text.js';

const HELP_TEXT = [
  'Привет! Я AI-помощник в VK.',
  '',
  'Примеры запросов:',
  '• Напиши сочинение на тему “Дружба”',
  '• Реши уравнение: 2x + 5 = 17',
  '• Объясни простыми словами, что такое API',
  '• Напиши пост для сообщества про скидку',
  '',
  'Просто отправь задачу обычным сообщением.',
].join('\n');

function isCommand(text, names) {
  const lower = text.toLowerCase();
  return names.some((name) => lower === name || lower.startsWith(`${name} `));
}

export async function handleVkEvent(event) {
  if (event.type !== 'message_new') return;

  const message = event.object?.message;
  if (!message) return;

  const peerId = message.peer_id;
  const userId = message.from_id;
  const rawText = normalizeText(message.text);

  if (!peerId || !userId) return;

  // Ignore empty messages and outgoing messages from the community itself.
  if (!rawText || message.out) return;

  if (isCommand(rawText, ['/start', 'start', 'начать', '/help', 'помощь'])) {
    await sendVkMessage(peerId, HELP_TEXT);
    return;
  }

  const rate = checkRateLimit(String(userId), {
    windowMs: config.limits.rateLimitWindowMs,
    max: config.limits.rateLimitMax,
  });

  if (!rate.allowed) {
    await sendVkMessage(peerId, 'Слишком много запросов подряд. Попробуй немного позже.');
    return;
  }

  const userText = truncateText(rawText, config.limits.maxInputChars);

  try {
    const answer = await askAI({ text: userText, userId });
    await sendVkMessage(peerId, answer);
  } catch (error) {
    console.error('AI/VK handling error:', error);
    await sendVkMessage(
      peerId,
      'Не получилось сгенерировать ответ. Попробуй повторить запрос чуть позже или переформулировать его.'
    );
  }
}
