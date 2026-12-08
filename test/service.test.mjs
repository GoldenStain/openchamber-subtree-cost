import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import http from 'node:http';
import net from 'node:net';
import test from 'node:test';

import { guestStatusViewSchema } from '@openchamber/sdk/schemas';

const getFreePort = () =>
  new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      srv.close((err) => (err ? reject(err) : resolve(port)));
    });
    srv.on('error', reject);
  });

const waitForHealth = async (url, token) => {
  const deadline = Date.now() + 8_000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${url}/health`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 200) return;
    } catch {
      // Wait for service startup.
    }
    await new Promise((r) => setTimeout(r, 80));
  }
  throw new Error('Service /health timed out');
};

test('bundled service/main.js serves /health, paginated /api/session rollup, SSE updates, and POST /status refresh', async (t) => {
  const token = 'test-secret-token';
  let sseRes = null;
  let refreshCount = 0;

  const mockOpenCode = http.createServer((req, res) => {
    if (req.headers.authorization !== `Bearer ${token}`) {
      res.writeHead(401).end();
      return;
    }
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    if (url.pathname === '/api/session') {
      const cursor = url.searchParams.get('cursor');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      if (!cursor) {
        refreshCount += 1;
        res.end(JSON.stringify({
          data: [
            { id: 'ses_root', title: 'Main Session', cost: 19.8959, time: { updated: 100 } },
            { id: 'ses_native_child', parentID: 'ses_root', title: 'Explore Child', cost: 2.5, time: { updated: 110 } },
          ],
          cursor: { next: 'page2' },
        }));
        return;
      }
      if (cursor === 'page2') {
        res.end(JSON.stringify({
          data: [
            {
              id: 'ses_op_child',
              title: 'Operator Child',
              cost: 5.0,
              metadata: { openchamber: { kind: 'operator-child', parentID: 'ses_root' } },
              time: { updated: 120 },
            },
          ],
          cursor: { next: null },
        }));
        return;
      }
    }
    if (url.pathname === '/api/event') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
      sseRes = res;
      res.write(': connected\n\n');
      return;
    }
    res.writeHead(404).end();
  });

  await new Promise((resolve) => mockOpenCode.listen(0, '127.0.0.1', resolve));
  const openCodeAddr = mockOpenCode.address();
  const openCodeUrl = `http://127.0.0.1:${openCodeAddr.port}`;
  const servicePort = await getFreePort();
  const serviceUrl = `http://127.0.0.1:${servicePort}`;

  const child = spawn(process.execPath, ['service/main.js'], {
    cwd: new URL('..', import.meta.url),
    env: {
      PATH: process.env.PATH ?? '',
      OPENCHAMBER_SERVICE_PORT: String(servicePort),
      OPENCHAMBER_SERVICE_TOKEN: token,
      OPENCHAMBER_OPENCODE_URL: openCodeUrl,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  t.after(async () => {
    sseRes?.end();
    child.kill('SIGTERM');
    await new Promise((resolve) => child.once('exit', resolve));
    await new Promise((resolve) => mockOpenCode.close(resolve));
  });

  await waitForHealth(serviceUrl, token);

  const unauth = await fetch(`${serviceUrl}/status`);
  assert.equal(unauth.status, 401);

  const statusRes = await fetch(`${serviceUrl}/status?sessionId=ses_root&locale=zh-CN`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(statusRes.status, 200);
  const view1 = await statusRes.json();
  assert.equal(guestStatusViewSchema.safeParse(view1).success, true);
  assert.equal(view1.rows[0].value, '$27.3959');
  assert.equal(view1.rows[1].value, '$19.8959');
  assert.equal(view1.rows[2].value, '$7.5');

  // Push live SSE update for a newly spawned grandchild and cost update.
  assert.ok(sseRes);
  sseRes.write(`data: ${JSON.stringify({
    type: 'session.created',
    created: 200,
    data: { sessionID: 'ses_live_sub', parentID: 'ses_op_child', title: 'Live Subagent' },
  })}\n\n`);
  sseRes.write(`data: ${JSON.stringify({
    type: 'session.usage.updated',
    created: 201,
    data: { sessionID: 'ses_live_sub', cost: 1.25 },
  })}\n\n`);

  await new Promise((r) => setTimeout(r, 80));

  const statusRes2 = await fetch(`${serviceUrl}/status?sessionId=ses_root&locale=en-US`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(statusRes2.status, 200);
  const view2 = await statusRes2.json();
  assert.equal(guestStatusViewSchema.safeParse(view2).success, true);
  assert.equal(view2.rows[0].value, '$28.6459');
  assert.equal(view2.rows[2].value, '$8.75');

  const rollupRes = await fetch(`${serviceUrl}/rollup?sessionId=ses_root`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(rollupRes.status, 200);
  const rollupPayload = await rollupRes.json();
  assert.equal(rollupPayload.root.subagentCount, 3);
  assert.equal(rollupPayload.items.length, 3);
  assert.equal(rollupPayload.items[0].id, 'ses_op_child');
  assert.equal(rollupPayload.items[0].depth, 0);
  assert.equal(rollupPayload.items[1].id, 'ses_live_sub');
  assert.equal(rollupPayload.items[1].depth, 1);

  const countBeforeRefresh = refreshCount;
  const refreshRes = await fetch(`${serviceUrl}/rollup?sessionId=ses_root`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: 'refresh' }),
  });
  assert.equal(refreshRes.status, 200);
  assert.equal(refreshCount, countBeforeRefresh + 1);
});
