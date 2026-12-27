const { setCors, sendJson } = require('./_utils');

module.exports = function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed.' });
  if (!process.env.VAPID_PUBLIC_KEY) {
    return sendJson(res, 500, { error: 'VAPID_PUBLIC_KEY is not configured.' });
  }
  return sendJson(res, 200, { publicKey: process.env.VAPID_PUBLIC_KEY });
};
