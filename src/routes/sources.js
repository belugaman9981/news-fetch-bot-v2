const express = require('express');
const router = express.Router();
const { getAllSources } = require('../fetcher');

// GET /api/sources?apiKey=KEY&category=tech&language=en
router.get('/', (req, res) => {
  const { category, language, country } = req.query;
  let sources = getAllSources();

  if (category) sources = sources.filter(s => s.category === category);
  if (language) sources = sources.filter(s => s.language === language);
  if (country) sources = sources.filter(s => s.country === country);

  res.json({ status: 'ok', sources });
});

module.exports = router;
