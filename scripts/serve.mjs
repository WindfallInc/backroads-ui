import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.json': 'application/json', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };

export function serveDocs({ port = 4173, prefix = '/' } = {}) {
  const root = fileURLToPath(new URL('../dist/', import.meta.url)).replace(/\/$/, '');
  const server = createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (!path.startsWith(prefix)) throw new Error('Outside the site');
      const local = path.slice(prefix.length) + (path.endsWith('/') ? 'index.html' : '');
      const filename = resolve(root, local);
      if (!filename.startsWith(root + sep)) throw new Error('Outside the site');
      const info = await stat(filename);
      if (!info.isFile()) throw new Error('Missing file');
      res.writeHead(200, { 'content-type': types[extname(filename)] || 'application/octet-stream', 'content-length': info.size });
      if (req.method === 'HEAD') res.end();
      else createReadStream(filename).on('error', () => res.destroy()).pipe(res);
    } catch {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Page not found.');
    }
  });
  return new Promise((resolveServer, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolveServer({
      server, url: 'http://127.0.0.1:' + server.address().port + prefix
    }));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { url } = await serveDocs({ port: Number(process.env.PORT || 4173) });
  console.log('Backroads UI  ' + url);
}
