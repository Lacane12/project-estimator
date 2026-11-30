import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { createApp } from '../src/server.js';

test('HTTP: каталог, расчёт, сохранение, рестарт, удаление и ошибки', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'estimator-'));
  let app;
  async function start() { app = createApp({ dataFile: join(dir, 'data.json') }); app.listen(0, '127.0.0.1'); await once(app, 'listening'); return `http://127.0.0.1:${app.address().port}`; }
  async function stop() { await new Promise((resolve, reject) => app.close(e => e ? reject(e) : resolve())); }
  t.after(async () => { if (app.listening) await stop(); rmSync(dir, { recursive: true, force: true }); });
  let base = await start();
  const request = (path, method = 'GET', body) => fetch(base + path, { method, ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) }) });
  const payload = { projectName: '<script>Тест</script>', items: [{ serviceId: 'direct-setup', quantity: 2 }], discountPercent: 10 };
  assert.deepEqual(await (await request('/health')).json(), { status: 'ok' });
  assert.equal((await (await request('/api/services')).json()).length, 6);
  for (const path of ['/', '/app.js', '/style.css', '/docs', '/openapi.json']) assert.equal((await request(path)).status, 200);
  const preview = await request('/api/estimates/preview', 'POST', payload);
  assert.equal(preview.status, 200); assert.equal((await preview.json()).totalKopecks, 2160000);
  assert.deepEqual(await (await request('/api/estimates')).json(), []);
  const created = await request('/api/estimates', 'POST', payload);
  assert.equal(created.status, 201);
  const estimate = await created.json();
  assert.equal(created.headers.get('location'), `/api/estimates/${estimate.id}`);
  assert.ok(!Number.isNaN(Date.parse(estimate.createdAt)));
  assert.deepEqual(await (await request(`/api/estimates/${estimate.id}`)).json(), estimate);
  await stop(); base = await start();
  assert.deepEqual(await (await request('/api/estimates')).json(), [estimate]);
  assert.equal((await request(`/api/estimates/${estimate.id}`, 'DELETE')).status, 204);
  assert.equal((await request(`/api/estimates/${estimate.id}`)).status, 404);
  assert.equal((await request(`/api/estimates/${estimate.id}`, 'DELETE')).status, 404);
  await stop(); base = await start();
  assert.deepEqual(await (await request('/api/estimates')).json(), []);
  for (const body of ['{', 'null', '{}']) assert.equal((await request('/api/estimates', 'POST', body)).status, 400);
  assert.equal((await fetch(base + '/api/estimates', { method: 'POST', body: '{}' })).status, 415);
  assert.equal((await request('/api/estimates', 'POST', 'a'.repeat(65537))).status, 413);
  assert.equal((await request('/unknown')).status, 404);
  assert.equal((await request('/api/services', 'PUT')).status, 404);
});
