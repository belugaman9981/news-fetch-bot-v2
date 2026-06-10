const express = require('express');
const router = express.Router();
const { loadKeys, createKey, revokeKey, deleteKey } = require('../keystore');

// GET /api/keys — list all keys
router.get('/', (req, res) => {
  res.json({ status: 'ok', keys: loadKeys() });
});

// POST /api/keys — create a new key
router.post('/', (req, res) => {
  const { name, limit } = req.body;
  const key = createKey(name, parseInt(limit) || 0);
  res.json({ status: 'ok', key });
});

// PATCH /api/keys/:id/revoke — toggle revoke
router.patch('/:id/revoke', (req, res) => {
  const key = revokeKey(req.params.id);
  if (!key) return res.status(404).json({ status: 'error', message: 'Key not found' });
  res.json({ status: 'ok', key });
});

// DELETE /api/keys/:id — delete a key
router.delete('/:id', (req, res) => {
  deleteKey(req.params.id);
  res.json({ status: 'ok', message: 'Key deleted' });
});

module.exports = router;
