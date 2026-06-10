const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../../data/keys.json');

function loadKeys() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
      fs.writeFileSync(DB_PATH, JSON.stringify([]));
    }
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    return [];
  }
}

function saveKeys(keys) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(keys, null, 2));
}

function getKey(apiKey) {
  return loadKeys().find(k => k.key === apiKey);
}

function createKey(name, limit = 0) {
  const { v4: uuidv4 } = require('uuid');
  const keys = loadKeys();
  const newKey = {
    id: uuidv4(),
    name: name || 'Unnamed key',
    key: 'nfb_' + uuidv4().replace(/-/g, ''),
    limit,
    requests: 0,
    lastReset: new Date().toISOString().split('T')[0],
    active: true,
    created: new Date().toISOString()
  };
  keys.push(newKey);
  saveKeys(keys);
  return newKey;
}

function incrementRequests(apiKey) {
  const keys = loadKeys();
  const today = new Date().toISOString().split('T')[0];
  const k = keys.find(x => x.key === apiKey);
  if (!k) return;
  if (k.lastReset !== today) { k.requests = 0; k.lastReset = today; }
  k.requests++;
  saveKeys(keys);
}

function revokeKey(id) {
  const keys = loadKeys();
  const k = keys.find(x => x.id === id);
  if (k) { k.active = !k.active; saveKeys(keys); }
  return k;
}

function deleteKey(id) {
  let keys = loadKeys();
  keys = keys.filter(x => x.id !== id);
  saveKeys(keys);
}

module.exports = { loadKeys, getKey, createKey, incrementRequests, revokeKey, deleteKey };
