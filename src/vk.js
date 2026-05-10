import { config } from './config.js';
import { splitMessage } from './utils/text.js';

const VK_API_URL = 'https://api.vk.com/method';

async function callVk(method, params) {
  if (!config.vk.groupToken) {
    throw new Error('VK_GROUP_TOKEN is empty.');
  }

  const body = new URLSearchParams({
    ...params,
    access_token: config.vk.groupToken,
    v: config.vk.apiVersion,
  });

  const response = await fetch(`${VK_API_URL}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  const json = await response.json();
  if (!response.ok || json.error) {
    const message = json.error?.error_msg || response.statusText || 'VK API error';
    throw new Error(message);
  }

  return json.response;
}

export async function sendVkMessage(peerId, message) {
  const chunks = splitMessage(message, config.limits.maxVkMessageChars);

  for (const chunk of chunks) {
    await callVk('messages.send', {
      peer_id: String(peerId),
      message: chunk,
      random_id: String(Date.now() + Math.floor(Math.random() * 1_000_000)),
    });
  }
}
