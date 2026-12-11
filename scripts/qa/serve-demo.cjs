const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp4':'video/mp4','.vtt':'text/vtt; charset=utf-8','.pdf':'application/pdf'};
function createServer() {
  return http.createServer((req,res) => {
    const publicPaths = new Set(JSON.parse(fs.readFileSync(path.join(root, 'scripts/release/public-files.json'))).paths);
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname); } catch { res.writeHead(400).end(); return; }
    if (pathname.endsWith('/')) pathname += 'index.html';
    if (!publicPaths.has(pathname) || !['GET','HEAD'].includes(req.method)) {res.writeHead(404).end();return;}
    const file = path.resolve(root, '.' + pathname);
    if (!file.startsWith(root + path.sep)) {res.writeHead(403).end();return;}
    fs.stat(file,(error,info) => {
      if(error){res.writeHead(404).end();return;}
      const headers = {'Content-Type':types[path.extname(file)] || 'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'};
      let start = 0;
      let end = info.size - 1;
      let status = 200;
      if (req.headers.range && req.method === 'GET') {
        const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
        if (!match || (!match[1] && !match[2])) {
          res.writeHead(416, {'Content-Range':'bytes */'+info.size}).end();
          return;
        }
        start = match[1] ? Number(match[1]) : Math.max(0, info.size - Number(match[2]));
        if (match[1] && match[2]) end = Math.min(end, Number(match[2]));
        if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end) {
          res.writeHead(416, {'Content-Range':'bytes */'+info.size}).end();
          return;
        }
        headers['Content-Range'] = 'bytes '+start+'-'+end+'/'+info.size;
        status = 206;
      }
      headers['Content-Length'] = end - start + 1;
      res.writeHead(status, headers);
      if (req.method === 'HEAD' || info.size === 0) {res.end();return;}
      const stream = fs.createReadStream(file, {start,end});
      stream.on('error', () => res.destroy());
      res.on('close', () => stream.destroy());
      stream.pipe(res);
    });
  });
}
if (require.main === module) {
  const port=Number(process.argv[2] || 4188);
  const preview = createServer();
  preview.listen(port,'127.0.0.1',() => process.stdout.write('Local candidate: http://127.0.0.1:' + preview.address().port + '/?lang=en\n'));
}
module.exports={createServer};
