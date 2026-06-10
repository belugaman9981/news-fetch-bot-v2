const express = require('express');
const router = express.Router();
const { fetchFromCategory } = require('../fetcher');

// GET /api/headlines?apiKey=KEY&category=technology&pageSize=10
router.get('/', async (req, res) => {
  const { category = 'general', pageSize = 20, page = 1 } = req.query;
  const size = Math.min(parseInt(pageSize) || 20, 100);

  try {
    const articles = await fetchFromCategory(category, size);
    res.json({
      status: 'ok',
      totalResults: articles.length,
      articles
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

module.exports = router;
