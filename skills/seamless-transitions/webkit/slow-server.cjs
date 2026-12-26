// Serve a built site slowly, like a phone on mobile data, to watch a move land while the page is still loading.
// usage: node slow-server.cjs <dist folder> <port> [html tail ms, 700] [font ms, 1200] [other files ms, 300]
// The HTML head goes at once and the rest after the tail delay; /api/* answers 204; /x serves x.html.
const http = require('http'), fs = require('fs'), path = require('path');
const [dist, port, tail = 700, font = 1200, asset = 300] = process.argv.slice(2);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
  if (p.startsWith('/api/')) { res.writeHead(204); return res.end(); }
  let f = path.join(dist, p);
  if (p === '/') f = path.join(dist, 'index.html');
  else if (!path.extname(p)) f = path.join(dist, p.replace(/\/$/, '') + '.html');
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end('no'); }
  const ext = path.extname(f), body = fs.readFileSync(f);
  res.writeHead(200, { 'content-type': types[ext] || 'application/octet-stream', 'cache-control': 'no-store' });
  if (ext === '.html') {
    const cut = body.indexOf('</head>') + 7;
    res.write(body.subarray(0, cut));
    setTimeout(() => res.end(body.subarray(cut)), +tail);
  } else setTimeout(() => res.end(body), ext === '.woff2' ? +font : +asset);
}).listen(+port, () => console.log('slow on', port));
