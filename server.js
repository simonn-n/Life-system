// Run: node server.js   then open http://localhost:8080
const http = require('http'), fs = require('fs'), path = require('path');
const FILES = ['index.html', 'styles.css', ...['store','ui','habits','food','strava','settings','app'].map(n => `js/${n}.js`)];
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const proxy = url.pathname.match(/^\/proxy\/(www\.strava\.com|www\.api-v3\.strava\.com)(\/.*)$/);
  if (proxy) {
    try {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const headers = {};
      for (const h of ['authorization', 'content-type']) if (req.headers[h]) headers[h] = req.headers[h];
      const r = await fetch(`https://${proxy[1]}${proxy[2]}${url.search}`, { method: req.method, headers, body: chunks.length ? Buffer.concat(chunks) : undefined });
      res.writeHead(r.status, { 'content-type': 'application/json' });
      return res.end(Buffer.from(await r.arrayBuffer()));
    } catch { res.writeHead(502); return res.end(); }
  }
  const file = url.pathname.slice(1) || 'index.html';
  if (!FILES.includes(file)) { res.writeHead(404); return res.end('Not found'); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] });
  fs.createReadStream(path.join(__dirname, file)).pipe(res);
}).listen(8080, '127.0.0.1', () => console.log('http://localhost:8080'));
