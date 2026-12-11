const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const PUBLIC_FILES = new Set(['/index.html', '/styles.css', '/app.js']);
const IMAGE_PREFIX = '/src/assets/images/';
const IMAGE_DIR = path.join(__dirname, 'src', 'assets', 'images');
const ALLOWED_IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg']);

app.disable('x-powered-by');

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/favicon.ico', (_req, res) => {
  res.status(204).end();
});

app.use((req, res, next) => {
  if (req.method !== 'GET') return next();

  if (PUBLIC_FILES.has(req.path)) {
    return res.sendFile(path.join(__dirname, path.basename(req.path)));
  }

  if (req.path.startsWith(IMAGE_PREFIX)) {
    const fileName = path.basename(req.path);
    const ext = path.extname(fileName).toLowerCase();
    if (fileName === req.path.slice(IMAGE_PREFIX.length) && ALLOWED_IMAGE_EXT.has(ext)) {
      return res.sendFile(path.join(IMAGE_DIR, fileName), { maxAge: '7d' }, (err) => {
        if (err && !res.headersSent) res.status(404).send('Not found');
      });
    }
    return res.status(404).send('Not found');
  }

  return next();
});

app.use((req, res) => {
  if (req.method === 'GET' && !path.extname(req.path)) {
    return res.sendFile(path.join(__dirname, 'index.html'));
  }
  return res.status(404).send('Not found');
});

app.listen(PORT, HOST, () => {
  console.log(`Island Weather listening on http://${HOST}:${PORT}`);
});
