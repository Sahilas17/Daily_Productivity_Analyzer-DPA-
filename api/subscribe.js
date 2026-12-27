const { kv } = require('@vercel/kv');
const {
  setCors,
  sendJson,
  validateSubscription,
  subscriptionId
} = require('./_utils');

module.exports = async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method === 'POST') {
    const subscription = req.body?.subscription;
    const intervalMinutes = Number(req.body?.intervalMinutes);
    if (!validateSubscription(subscription)) {
      return sendJson(res, 400, { error: 'Invalid push subscription.' });
    }
    if (!Number.isFinite(intervalMinutes) || intervalMinutes < 15 || intervalMinutes > 1440) {
      return sendJson(res, 400, { error: 'Interval must be between 15 minutes and 24 hours.' });
    }

    const id = subscriptionId(subscription);
    const key = `dpa:subscription:${id}`;
    const existing = await kv.get(key);
    const record = {
      id,
      subscription,
      intervalMinutes,
      lastSentAt: existing?.lastSentAt || Date.now()
    };
    await kv.set(key, record);
    await kv.sadd('dpa:subscriptions', id);
    return sendJson(res, 200, { ok: true, id });
  }

  if (req.method === 'DELETE') {
    const subscription = req.body?.subscription;
    if (!validateSubscription(subscription)) {
      return sendJson(res, 400, { error: 'Invalid push subscription.' });
    }
    const id = subscriptionId(subscription);
    await kv.srem('dpa:subscriptions', id);
    await kv.del(`dpa:subscription:${id}`);
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 405, { error: 'Method not allowed.' });
};
