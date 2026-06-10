const { getKey, incrementRequests } = require('../keystore');

function validateKey(req, res, next) {
  const apiKey = req.query.apiKey || req.headers['x-api-key'];

  if (!apiKey) {
    return res.status(401).json({ status: 'error', code: 'apiKeyMissing', message: 'Your API key is missing. Add ?apiKey=YOUR_KEY to the request.' });
  }

  const keyData = getKey(apiKey);

  if (!keyData) {
    return res.status(401).json({ status: 'error', code: 'apiKeyInvalid', message: 'API key not found.' });
  }

  if (!keyData.active) {
    return res.status(403).json({ status: 'error', code: 'apiKeyRevoked', message: 'This API key has been revoked.' });
  }

  // Check daily limit
  if (keyData.limit > 0) {
    const today = new Date().toISOString().split('T')[0];
    const requests = keyData.lastReset === today ? keyData.requests : 0;
    if (requests >= keyData.limit) {
      return res.status(429).json({ status: 'error', code: 'rateLimited', message: `Daily limit of ${keyData.limit} requests reached.` });
    }
  }

  incrementRequests(apiKey);
  req.apiKey = keyData;
  next();
}

module.exports = { validateKey };
