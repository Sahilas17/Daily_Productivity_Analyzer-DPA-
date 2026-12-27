const crypto = require('crypto');

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.APP_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
}

function sendJson(res, status, value) {
  res.status(status).json(value);
}

function validateSubscription(subscription) {
  return Boolean(
    subscription &&
    typeof subscription.endpoint === 'string' &&
    subscription.endpoint &&
    subscription.keys &&
    typeof subscription.keys.p256dh === 'string' &&
    typeof subscription.keys.auth === 'string'
  );
}

function subscriptionId(subscription) {
  return crypto.createHash('sha256').update(subscription.endpoint).digest('hex');
}

function requireCron(req, res) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    sendJson(res, 500, { error: 'CRON_SECRET is not configured.' });
    return false;
  }
  if (req.headers.authorization !== `Bearer ${secret}`) {
    sendJson(res, 401, { error: 'Unauthorized.' });
    return false;
  }
  return true;
}

module.exports = {
  setCors,
  sendJson,
  validateSubscription,
  subscriptionId,
  requireCron
};
