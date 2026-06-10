const express = require('express');
const cors = require('cors');
const path = require('path');

const headlinesRouter = require('./src/routes/headlines');
const everythingRouter = require('./src/routes/everything');
const sourcesRouter = require('./src/routes/sources');
const keysRouter = require('./src/routes/keys');
const { validateKey } = require('./src/middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API routes (key validation applied per route)
app.use('/api/headlines', validateKey, headlinesRouter);
app.use('/api/everything', validateKey, everythingRouter);
app.use('/api/sources', validateKey, sourcesRouter);

// Key management (no auth needed to generate keys)
app.use('/api/keys', keysRouter);

// Root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🗞  News Fetch Bot running at http://localhost:${PORT}`);
  console.log(`📡 API ready at http://localhost:${PORT}/api\n`);
});
