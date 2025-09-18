// Basic Express server with in-memory store
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = 4000;

// In-memory database
const urls = {}; // shortcode -> { longUrl, expiresAt, createdAt, clicks: [] }

function genCode(len=6){
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let s='';
  for(let i=0;i<len;i++) s += chars[Math.floor(Math.random()*chars.length)];
  return s;
}

// Create short URL
app.post('/api/shorten', (req, res) => {
  const { longUrl, customCode, validityMinutes } = req.body;
  if(!longUrl) return res.status(400).json({error:'longUrl required'});
  const validity = Number.isInteger(validityMinutes) ? validityMinutes : 30;

  let code = customCode && String(customCode).trim();
  if(code){
    if(!/^[a-zA-Z0-9_-]{3,20}$/.test(code)) return res.status(400).json({error:'invalid shortcode format'});
    if(urls[code]) return res.status(409).json({error:'shortcode already exists'});
  } else {
    do { code = genCode(6); } while(urls[code]);
  }

  const now = Date.now();
  const expiresAt = now + validity * 60 * 1000;
  urls[code] = { longUrl, createdAt: now, expiresAt, clicks: [] };

  res.json({ shortcode: code, shortUrl: `http://localhost:4000/${code}`, expiresAt });
});

// Redirect endpoint
app.get('/:code', (req, res) => {
  const code = req.params.code;
  const rec = urls[code];
  if(!rec) return res.status(404).send('Not found');
  if(Date.now() > rec.expiresAt) return res.status(410).send('Expired');

  // Record click (minimal data)
  rec.clicks.push({ ts: Date.now(), source: req.get('referer') || 'direct', geo: 'unknown' });
  res.redirect(rec.longUrl);
});

// Stats endpoint
app.get('/api/stats/:code', (req, res) => {
  const rec = urls[req.params.code];
  if(!rec) return res.status(404).json({error:'not found'});
  res.json({ shortcode: req.params.code, longUrl: rec.longUrl, createdAt: rec.createdAt, expiresAt: rec.expiresAt, clicks: rec.clicks });
});

// List all
app.get('/api/list', (req, res) => {
  const all = Object.keys(urls).map(k => ({ shortcode:k, longUrl: urls[k].longUrl, createdAt: urls[k].createdAt, expiresAt: urls[k].expiresAt, clicks: urls[k].clicks.length }));
  res.json(all);
});

app.listen(PORT, ()=> console.log('Server listening', PORT));
