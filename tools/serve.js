// Server statis lokal untuk pratinjau (tanpa dependensi): node tools/serve.js [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const akar = resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const port = Number(process.argv[2] ?? 8080);
const jenis = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png',
};

createServer(async (req, res) => {
  const jalur = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const berkas = normalize(join(akar, jalur.endsWith('/') ? jalur + 'index.html' : jalur));
  if (!berkas.startsWith(akar)) { res.writeHead(403).end(); return; }
  try {
    const isi = await readFile(berkas);
    res.writeHead(200, { 'Content-Type': jenis[extname(berkas)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(isi);
  } catch {
    res.writeHead(404).end('tidak ditemukan');
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/`));
