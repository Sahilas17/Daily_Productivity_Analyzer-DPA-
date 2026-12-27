const { kv } = require('@vercel/kv');
const { setCors, sendJson, requireCron } = require('./_utils');
const { sendPush } = require('./_push');

module.exports = async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed.' });
  if (!requireCron(req, res)) return;

  const ids = await kv.smembers('dpa:subscriptions');
  const now = Date.now();
  let sent = 0;
  let removed = 0;

  for (const id of ids || []) {
    const key = `dpa:subscription:${id}`;
    const record = await kv.get(key);
    if (!record) {
      await kv.srem('dpa:subscriptions', id);
      removed++;
      continue;
    }
    if (now - record.lastSentAt < record.intervalMinutes * 60 * 1000) continue;

    try {
      await sendPush(record.subscription, {
        title: 'DPA Check-in',
        body: 'What did you just accomplish?',
        tag: 'dpa-checkin',
        url: process.env.APP_URL || '/'
      });
      await kv.set(key, { ...record, lastSentAt: now });
      sent++;
    } catch (error) {
      if (error.statusCode === 404 || error.statusCode === 410) {
        await kv.srem('dpa:subscriptions', id);
        await kv.del(key);
        removed++;
      }
    }
  }

  return sendJson(res, 200, { ok: true, sent, removed });
};
