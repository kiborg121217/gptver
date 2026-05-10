# VK AI Bot

Самостоятельный MVP-проект: AI-бот в сообщениях сообщества VK.

Пользователь пишет сообщение в сообщество VK → VK отправляет событие на backend → backend отправляет текст в AI-модель → ответ возвращается пользователю в VK.

## Что уже есть

- Express backend.
- Webhook `/vk/callback` для VK Callback API.
- Проверка `confirmation` от VK.
- Обработка `message_new`.
- Отправка ответа через `messages.send`.
- AI-адаптер `mock` для локального теста без ключей.
- AI-адаптер `openai_compatible` для Yandex AI Studio или другого OpenAI-compatible API.
- Лимит запросов на пользователя.
- Разбиение длинных ответов на несколько VK-сообщений.

## Быстрый старт локально

```bash
npm install
cp .env.example .env
npm run dev
```

Проверь сервер:

```bash
curl http://localhost:3000/health
```

## Настройка VK

1. Создай новое сообщество VK.
2. Включи сообщения сообщества.
3. В настройках сообщества открой раздел API / Callback API.
4. Создай ключ доступа сообщества с правом на сообщения.
5. В `.env` добавь:

```env
VK_GROUP_TOKEN=токен_сообщества
VK_CONFIRMATION_CODE=строка_подтверждения_сервера_из_VK
VK_SECRET_KEY=секретный_ключ_если_указал_его_в_VK
```

6. После деплоя укажи в VK URL сервера:

```txt
https://твой-домен/vk/callback
```

7. В событиях Callback API включи `message_new`.

## Подключение Yandex AI Studio

В `.env`:

```env
AI_PROVIDER=openai_compatible
AI_BASE_URL=https://llm.api.cloud.yandex.net/v1
AI_API_KEY=секретный_ключ_Yandex_AI_Studio
AI_MODEL=gpt://folder_id/model_id/latest
```

Пример формата модели:

```env
AI_MODEL=gpt://b1gxxxxxxxxxxxxxxx/qwen3-235b-a22b-fp8/latest
```

## Локальный тест Callback API

Пока `AI_PROVIDER=mock`, можно имитировать событие VK:

```bash
curl -X POST http://localhost:3000/vk/callback \
  -H "Content-Type: application/json" \
  -d '{
    "type":"message_new",
    "object":{
      "message":{
        "peer_id":123,
        "from_id":123,
        "text":"Реши пример: 2x + 5 = 17"
      }
    }
  }'
```

Ответ webhook будет `ok`. Реальная отправка сообщения в VK сработает только при заполненном `VK_GROUP_TOKEN` и реальном `peer_id`.

## Переменные окружения

```env
PORT=3000
PUBLIC_BASE_URL=https://your-domain.example.com

VK_GROUP_TOKEN=
VK_CONFIRMATION_CODE=
VK_SECRET_KEY=
VK_API_VERSION=5.199

AI_PROVIDER=mock
AI_BASE_URL=https://llm.api.cloud.yandex.net/v1
AI_API_KEY=
AI_MODEL=

MAX_INPUT_CHARS=4000
MAX_VK_MESSAGE_CHARS=3500
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=5
```

## Рекомендуемый деплой

Для нового проекта можно использовать любой отдельный хостинг:

- Railway
- Render, но новый отдельный сервис
- VPS
- Yandex Cloud Serverless Functions / Container Registry
- Timeweb Cloud

Главное: у backend должен быть публичный HTTPS URL для VK Callback API.
