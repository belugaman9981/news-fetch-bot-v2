# news-fetch-bot

A self-hosted NewsAPI.org clone — no rate limits, no account required. Scrapes RSS feeds and news sites with a built-in API key management system.

## Features
- `/api/headlines` — top headlines by category
- `/api/everything` — search across all sources
- `/api/sources` — list available sources
- API key generation + daily rate limiting
- Web dashboard to manage keys and browse articles

## Setup

```bash
npm install
node server.js
```

Then open `http://localhost:3000`

## API Usage

```bash
# Get headlines
curl "http://localhost:3000/api/headlines?apiKey=YOUR_KEY&category=technology"

# Search everything
curl "http://localhost:3000/api/everything?apiKey=YOUR_KEY&q=bitcoin"

# List sources
curl "http://localhost:3000/api/sources?apiKey=YOUR_KEY"

# Create a new API key
curl -X POST http://localhost:3000/api/keys \
  -H "Content-Type: application/json" \
  -d '{"name": "My app", "limit": 0}'
```

## Sources
Scrapes 20+ RSS feeds across: General, Technology, Business, Sports, Science, Health, Entertainment
