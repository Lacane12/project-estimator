import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, renameSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { calculate, services, InputError } from './domain.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const staticFiles = { '/': ['index.html', 'text/html'], '/app.js': ['app.js', 'text/javascript'], '/style.css': ['style.css', 'text/css'], '/docs': ['swagger.html', 'text/html'], '/openapi.json': ['openapi.json', 'application/json'] };

export function createApp({ dataFile = resolve(root, 'data/estimates.json'), allowedOrigins = (process.env.CORS_ORIGINS || 'https://lacane12.github.io,http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173').split(',').map(origin => origin.trim()) } = {}) {
  let estimates = existsSync(dataFile) ? JSON.parse(readFileSync(dataFile, 'utf8')) : [];
  if (!Array.isArray(estimates)) throw new Error('Некорректный файл данных');
  function persist(next) {
    mkdirSync(dirname(dataFile), { recursive: true });
    writeFileSync(`${dataFile}.tmp`, JSON.stringify(next, null, 2));
    renameSync(`${dataFile}.tmp`, dataFile);
    estimates = next;
  }
  return createServer(async (req, res) => {
    const json = (status, value) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(value)); };
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      const origin = req.headers.origin;
      if (origin) {
        res.setHeader('Vary', 'Origin');
        if (!allowedOrigins.includes(origin) && origin !== `http://${req.headers.host}`) return json(403, { error: 'Origin не разрешён' });
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Expose-Headers', 'Location');
      }
      if (req.method === 'OPTIONS' && (path.startsWith('/api/') || path === '/health')) {
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
        res.setHeader('Access-Control-Max-Age', '600');
        if (origin && req.headers['access-control-request-private-network'] === 'true') res.setHeader('Access-Control-Allow-Private-Network', 'true');
        res.writeHead(204); return res.end();
      }
      if (req.method === 'GET' && staticFiles[path]) {
        const [file, type] = staticFiles[path];
        res.writeHead(200, { 'Content-Type': `${type}; charset=utf-8` });
        return res.end(readFileSync(resolve(root, 'public', file)));
      }
      if (req.method === 'GET' && path === '/health') return json(200, { status: 'ok' });
      if (req.method === 'GET' && path === '/api/services') return json(200, services);
      if (req.method === 'GET' && path === '/api/estimates') return json(200, estimates);
      if (req.method === 'POST' && ['/api/estimates', '/api/estimates/preview'].includes(path)) {
        if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') return json(415, { error: 'Используйте Content-Type: application/json' });
        const chunks = []; let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 65536) { json(413, { error: 'Тело запроса больше 64 КиБ' }); return; }
          chunks.push(chunk);
        }
        let input;
        try { input = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return json(400, { error: 'Некорректный JSON' }); }
        const result = calculate(input);
        if (path.endsWith('/preview')) return json(200, result);
        const estimate = { ...result, id: randomUUID(), createdAt: new Date().toISOString() };
        persist([...estimates, estimate]);
        res.setHeader('Location', `/api/estimates/${estimate.id}`);
        return json(201, estimate);
      }
      const match = path.match(/^\/api\/estimates\/([^/]+)$/);
      if (match && ['GET', 'DELETE'].includes(req.method)) {
        const found = estimates.find(e => e.id === match[1]);
        if (!found) return json(404, { error: 'Смета не найдена' });
        if (req.method === 'GET') return json(200, found);
        persist(estimates.filter(e => e.id !== found.id));
        res.writeHead(204); return res.end();
      }
      return json(404, { error: 'Маршрут не найден' });
    } catch (error) {
      if (error instanceof InputError) return json(400, { error: error.message });
      console.error(error);
      if (!res.headersSent) json(500, { error: 'Внутренняя ошибка сервера' });
      else res.end();
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createApp({ dataFile: process.env.DATA_FILE });
  server.listen(Number(process.env.PORT || 3000), '0.0.0.0', () => console.log('Project Estimator: http://localhost:' + (process.env.PORT || 3000)));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)));
}
