export async function askMockAI({ text }) {
  return [
    'Это тестовый ответ MVP-бота.',
    '',
    `Вы написали: ${text}`,
    '',
    'Когда подключишь AI_PROVIDER=openai_compatible и добавишь ключ модели, здесь будет настоящий AI-ответ.',
  ].join('\n');
}
