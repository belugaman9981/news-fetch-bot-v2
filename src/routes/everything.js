const express = require('express');
const router = express.Router();
const { searchArticles } = require('../fetcher');

// GET /api/everything?apiKey=KEY&q=bitcoin&sortBy=publishedAt&pageSize=20
router.get('/', async (req, res) => {
  const { q, sortBy = 'publishedAt', pageSize = 20 } = req.query;
  const size = Math.min(parseInt(pageSize) || 20, 100);

  try {
    const articles = await searchArticles(q, size, sortBy);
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
