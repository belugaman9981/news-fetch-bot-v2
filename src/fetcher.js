const Parser = require('rss-parser');
const axios = require('axios');
const cheerio = require('cheerio');

const parser = new Parser({ timeout: 8000 });

const RSS_SOURCES = {
  general: [
    { id: 'bbc-news', name: 'BBC News', url: 'http://feeds.bbci.co.uk/news/rss.xml', language: 'en', country: 'gb' },
    { id: 'reuters', name: 'Reuters', url: 'https://feeds.reuters.com/reuters/topNews', language: 'en', country: 'us' },
    { id: 'ap-news', name: 'AP News', url: 'https://feeds.apnews.com/rss/apf-topnews', language: 'en', country: 'us' },
    { id: 'cbc-news', name: 'CBC News', url: 'https://www.cbc.ca/cmlink/rss-topstories', language: 'en', country: 'ca' },
  ],
  technology: [
    { id: 'techcrunch', name: 'TechCrunch', url: 'https://techcrunch.com/feed/', language: 'en', country: 'us' },
    { id: 'the-verge', name: 'The Verge', url: 'https://www.theverge.com/rss/index.xml', language: 'en', country: 'us' },
    { id: 'ars-technica', name: 'Ars Technica', url: 'http://feeds.arstechnica.com/arstechnica/index', language: 'en', country: 'us' },
    { id: 'wired', name: 'Wired', url: 'https://www.wired.com/feed/rss', language: 'en', country: 'us' },
  ],
  business: [
    { id: 'bloomberg', name: 'Bloomberg', url: 'https://feeds.bloomberg.com/markets/news.rss', language: 'en', country: 'us' },
    { id: 'financial-times', name: 'Financial Times', url: 'https://www.ft.com/rss/home', language: 'en', country: 'gb' },
    { id: 'forbes', name: 'Forbes', url: 'https://www.forbes.com/innovation/feed/', language: 'en', country: 'us' },
  ],
  science: [
    { id: 'new-scientist', name: 'New Scientist', url: 'https://www.newscientist.com/feed/home/', language: 'en', country: 'gb' },
    { id: 'science-daily', name: 'Science Daily', url: 'https://www.sciencedaily.com/rss/all.xml', language: 'en', country: 'us' },
    { id: 'nasa', name: 'NASA', url: 'https://www.nasa.gov/rss/dyn/breaking_news.rss', language: 'en', country: 'us' },
  ],
  sports: [
    { id: 'espn', name: 'ESPN', url: 'https://www.espn.com/espn/rss/news', language: 'en', country: 'us' },
    { id: 'bbc-sport', name: 'BBC Sport', url: 'http://feeds.bbci.co.uk/sport/rss.xml', language: 'en', country: 'gb' },
  ],
  entertainment: [
    { id: 'variety', name: 'Variety', url: 'https://variety.com/feed/', language: 'en', country: 'us' },
    { id: 'hollywood-reporter', name: 'The Hollywood Reporter', url: 'https://www.hollywoodreporter.com/feed/', language: 'en', country: 'us' },
  ],
  health: [
    { id: 'healthline', name: 'Healthline', url: 'https://www.healthline.com/rss/health-news', language: 'en', country: 'us' },
    { id: 'who', name: 'World Health Organization', url: 'https://www.who.int/rss-feeds/news-english.xml', language: 'en', country: 'int' },
  ]
};

function getAllSources() {
  return Object.entries(RSS_SOURCES).flatMap(([category, sources]) =>
    sources.map(s => ({ ...s, category }))
  );
}

async function fetchRSS(source) {
  try {
    const feed = await parser.parseURL(source.url);
    return feed.items.slice(0, 20).map(item => ({
      source: { id: source.id, name: source.name },
      author: item.creator || item.author || source.name,
      title: item.title || '',
      description: item.contentSnippet || item.summary || '',
      url: item.link || '',
      urlToImage: extractImage(item),
      publishedAt: item.pubDate || item.isoDate || new Date().toISOString(),
      content: item.content || item.contentSnippet || '',
      category: source.category || 'general'
    }));
  } catch (err) {
    return [];
  }
}

function extractImage(item) {
  if (item.enclosure && item.enclosure.url) return item.enclosure.url;
  if (item['media:content'] && item['media:content'].$.url) return item['media:content'].$.url;
  const match = (item.content || '').match(/<img[^>]+src="([^">]+)"/);
  return match ? match[1] : null;
}

async function fetchFromCategory(category, pageSize = 20) {
  const sources = RSS_SOURCES[category] || RSS_SOURCES.general;
  const results = await Promise.allSettled(sources.map(s => fetchRSS(s)));
  return results
    .filter(r => r.status === 'fulfilled')
    .flatMap(r => r.value)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, pageSize);
}

async function searchArticles(query, pageSize = 20, sortBy = 'publishedAt') {
  const allSources = getAllSources();
  const results = await Promise.allSettled(allSources.map(s => fetchRSS(s)));
  let articles = results
    .filter(r => r.status === 'fulfilled')
    .flatMap(r => r.value);

  if (query) {
    const q = query.toLowerCase();
    articles = articles.filter(a =>
      (a.title || '').toLowerCase().includes(q) ||
      (a.description || '').toLowerCase().includes(q)
    );
  }

  if (sortBy === 'relevancy' && query) {
    const q = query.toLowerCase();
    articles.sort((a, b) => {
      const aScore = (a.title.toLowerCase().includes(q) ? 2 : 0) + (a.description.toLowerCase().includes(q) ? 1 : 0);
      const bScore = (b.title.toLowerCase().includes(q) ? 2 : 0) + (b.description.toLowerCase().includes(q) ? 1 : 0);
      return bScore - aScore;
    });
  } else {
    articles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  }

  return articles.slice(0, pageSize);
}

module.exports = { fetchFromCategory, searchArticles, getAllSources, RSS_SOURCES };
