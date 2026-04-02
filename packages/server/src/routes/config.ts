import { Router } from 'express';
import { getConfig, updateConfig } from '../config.js';

const router = Router();

router.get('/', (_req, res) => {
  const config = getConfig();
  // Don't expose sensitive fields
  const safe = {
    ...config,
    dns: {
      ...config.dns,
      api_key: config.dns.api_key ? '********' : '',
    },
    notifications: {
      ...config.notifications,
      telegram: {
        ...config.notifications.telegram,
        bot_token: config.notifications.telegram.bot_token ? '********' : '',
      },
    },
  };
  res.json(safe);
});

router.put('/', (req, res) => {
  const updated = updateConfig(req.body);
  res.json({ success: true, config: updated });
});

export default router;
