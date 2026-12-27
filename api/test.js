const { setCors, sendJson, validateSubscription } = require('./_utils');
const { sendPush } = require('./_push');

module.exports = async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed.' });

  const subscription = req.body?.subscription;
  if (!validateSubscription(subscription)) {
    return sendJson(res, 400, { error: 'Invalid push subscription.' });
  }
  try {
    await sendPush(subscription, {
      title: 'DPA Test Notification',
      body: 'Closed-browser push notifications are working.',
      tag: 'dpa-test'
    });
    return sendJson(res, 200, { ok: true });
  } catch (error) {
    return sendJson(res, 502, { error: error.message });
  }
};
