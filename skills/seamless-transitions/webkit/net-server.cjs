// Serve the site like Vercel over a phone's mobile data: per-request latency, one shared link of fixed
// bandwidth, Vercel's cache headers (public, max-age=0, must-revalidate + ETag, 304s) and vercel.json's own headers.
// usage: node net-server.cjs <root> <port> [rtt ms, 150] [KB/s, 200]   (kill -USR2 it to print the request log)
// Unlike slow-server.cjs it lets the browser cache (so a first visit and a page already seen differ as on a phone),
// compresses text and logs each response as done or aborted.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const [root, port, rtt = 150, kbs = 200] = process.argv.slice(2);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.json': 'application/json' };
const vj = path.join(root, 'vercel.json');
const conf = fs.existsSync(vj) ? JSON.parse(fs.readFileSync(vj, 'utf8')) : {};   // no vercel.json: Vercel's default headers only
const rx = (src) => new RegExp('^' + src.split('(.*)').map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.*)') + '$');
let linkFree = 0; const bps = kbs * 1024;
const log = [];
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  let p = decodeURIComponent(u.pathname);
  if (p.startsWith('/api/')) { res.writeHead(204); return res.end(); }
  let f = path.join(root, p);
  if (p === '/') f = path.join(root, 'index.html');
  else if (!path.extname(p)) f = path.join(root, p.replace(/\/$/, '') + '.html');
  setTimeout(() => {
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('no'); }
    let body = fs.readFileSync(f); const ext = path.extname(f);
    const etag = '"' + crypto.createHash('md5').update(body).digest('hex') + '"';
    const h = { 'content-type': types[ext] || 'application/octet-stream', 'cache-control': 'public, max-age=0, must-revalidate', etag };
    for (const r of conf.headers || []) {
      if (!rx(r.source).test(p)) continue;
      if (r.has && !r.has.every((c) => c.type === 'query' && u.searchParams.has(c.key))) continue;
      for (const x of r.headers) h[x.key.toLowerCase()] = x.value;
    }
    const line = `${Date.now() % 100000} ${req.method} ${req.url}`;
    if (req.headers['if-none-match'] === etag) { log.push(line + ' 304'); res.writeHead(304, h); return res.end(); }
    if (/^(text|application\/json)|javascript|svg/.test(h['content-type']) && /br|gzip/.test(req.headers['accept-encoding'] || '')) { const br = /br/.test(req.headers['accept-encoding']); body = br ? require('zlib').brotliCompressSync(body) : require('zlib').gzipSync(body, { level: 9 }); h['content-encoding'] = br ? 'br' : 'gzip'; h.vary = 'Accept-Encoding'; }
    const entry = line + ' 200 ' + body.length; log.push(entry); const at = log.length - 1; const t0 = Date.now();
    res.on('close', () => { log[at] = entry + (res.writableEnded ? ' done +' : ' ABORTED +') + (Date.now() - t0); });
    res.writeHead(200, h);
    // one shared link: 16 KB chunks, each waits its turn
    let off = 0;
    const next = () => {
      if (res.destroyed) return;
      if (off >= body.length) return res.end();
      const chunk = body.subarray(off, off + 16384); off += chunk.length;
      const now = Date.now(); linkFree = Math.max(now, linkFree) + (chunk.length / bps) * 1000;
      setTimeout(() => { res.write(chunk); next(); }, linkFree - now);
    };
    next();
  }, +rtt);
}).listen(+port, () => console.log('net on', port));
process.on('SIGUSR2', () => { console.log(log.splice(0).join('\n')); });
