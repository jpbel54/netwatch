import { getConfig } from '../config.js';

export async function sendTelegramNotification(message: string): Promise<boolean> {
  const config = getConfig();
  if (!config.notifications.telegram.enabled) return false;

  try {
    const { bot_token, chat_id } = config.notifications.telegram;
    const res = await fetch(
      `https://api.telegram.org/bot${bot_token}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id, text: `🔔 NetWatch: ${message}`, parse_mode: 'HTML' }),
      },
    );
    return res.ok;
  } catch (err) {
    console.error('[notifications] Telegram failed:', err);
    return false;
  }
}

export async function sendWebhookNotification(
  message: string,
  type: string,
): Promise<boolean> {
  const config = getConfig();
  if (!config.notifications.webhook.enabled) return false;

  try {
    const res = await fetch(config.notifications.webhook.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: 'netwatch',
        type,
        message,
        timestamp: new Date().toISOString(),
      }),
    });
    return res.ok;
  } catch (err) {
    console.error('[notifications] Webhook failed:', err);
    return false;
  }
}

export async function notify(message: string, type: string = 'info'): Promise<void> {
  await Promise.allSettled([
    sendTelegramNotification(message),
    sendWebhookNotification(message, type),
  ]);
}
