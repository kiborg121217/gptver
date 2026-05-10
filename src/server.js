import express from 'express';
import { config, validateConfig } from './config.js';
import { handleVkEvent } from './bot.js';

const app = express();
app.use(express.json({ limit: '1mb' }));

const { warnings, errors } = validateConfig();
for (const warning of warnings) console.warn(`Warning: ${warning}`);
for (const error of errors) console.error(`Config error: ${error}`);

app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'vk-ai-bot',
    callbackUrl: `${config.publicBaseUrl || 'https://your-domain.example.com'}/vk/callback`,
  });
});

app.get('/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.post('/vk/callback', (req, res) => {
  const event = req.body;

  if (config.vk.secretKey && event.secret && event.secret !== config.vk.secretKey) {
    return res.status(403).send('forbidden');
  }

  if (event.type === 'confirmation') {
    return res.send(config.vk.confirmationCode);
  }

  // VK expects a quick "ok". Heavy AI work continues asynchronously.
  res.send('ok');

  handleVkEvent(event).catch((error) => {
    console.error('Unhandled event error:', error);
  });
});

app.listen(config.port, () => {
  console.log(`VK AI bot listening on port ${config.port}`);
});
