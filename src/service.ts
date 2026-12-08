// Serves Work Status HTTP endpoints for the subtree-cost extension service.

import { realpathSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { createServiceHost } from '@openchamber/sdk';

import { OpenCodeSessionSync } from './opencode-client.ts';
import { buildRollupResponse, buildStatusView } from './tree.ts';

const readJsonBody = (req: http.IncomingMessage): Promise<unknown> =>
  new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > 64_000) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8').trim();
      if (!text) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(text));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });

const sendJson = (res: http.ServerResponse, status: number, body: unknown): void => {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
};

export type SubtreeServiceOptions = {
  port: number;
  token: string;
  openCodeUrl?: string;
  hostCallbackUrl?: string;
  fetchImpl?: typeof fetch;
};

export const createSubtreeCostServer = (options: SubtreeServiceOptions) => {
  const openCodeUrl = options.openCodeUrl?.trim() ?? '';
  const hostCallbackUrl = options.hostCallbackUrl?.trim() ?? '';
  const serviceHost = hostCallbackUrl
    ? createServiceHost({
      env: {
        OPENCHAMBER_HOST_CALLBACK_URL: hostCallbackUrl,
        OPENCHAMBER_SERVICE_TOKEN: options.token,
      },
    })
    : null;

  let lastEmitAt = 0;
  let emitTimer: ReturnType<typeof setTimeout> | null = null;
  const emitTreeUpdated = (): void => {
    if (!serviceHost) return;
    const now = Date.now();
    const waitMs = Math.max(0, 350 - (now - lastEmitAt));
    if (waitMs === 0) {
      lastEmitAt = now;
      void serviceHost.emit('tree-updated', { at: now }).catch(() => undefined);
      return;
    }
    if (emitTimer !== null) return;
    emitTimer = setTimeout(() => {
      emitTimer = null;
      lastEmitAt = Date.now();
      void serviceHost.emit('tree-updated', { at: lastEmitAt }).catch(() => undefined);
    }, waitMs);
    emitTimer.unref?.();
  };

  const sync = openCodeUrl
    ? new OpenCodeSessionSync({
      baseUrl: openCodeUrl,
      token: options.token,
      fetchImpl: options.fetchImpl,
      onTreeChange: emitTreeUpdated,
    })
    : null;

  if (sync) {
    sync.start();
  }

  const server = http.createServer((req, res) => {
    if (req.headers.authorization !== `Bearer ${options.token}`) {
      sendJson(res, 401, { error: 'unauthorized' });
      return;
    }
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    if (url.pathname === '/health' && req.method === 'GET') {
      sendJson(res, 200, { ok: true });
      return;
    }

    if (url.pathname !== '/status' && url.pathname !== '/rollup') {
      sendJson(res, 404, { error: 'not-found' });
      return;
    }

    const sessionIdParam = url.searchParams.get('sessionId')?.trim() ?? '';
    const sessionId = sessionIdParam.length > 0 ? sessionIdParam : null;
    const locale = url.searchParams.get('locale')?.trim() || 'en';

    if (req.method === 'POST') {
      void readJsonBody(req)
        .then(async (body) => {
          const actionId = body && typeof body === 'object' && 'id' in body ? String((body as { id: unknown }).id) : '';
          if (actionId !== 'refresh') {
            sendJson(res, 400, { message: `Unknown action: ${actionId}` });
            return;
          }
          if (sync) {
            await sync.syncAll();
          }
          if (sync?.syncError) {
            sendJson(res, 502, { message: sync.syncError });
            return;
          }
          sendJson(res, 200, { ok: true });
        })
        .catch((error) => {
          sendJson(res, 400, { message: error instanceof Error ? error.message : 'Bad request' });
        });
      return;
    }

    if (req.method !== 'GET') {
      sendJson(res, 405, { error: 'method-not-allowed' });
      return;
    }

    void (async () => {
      if (sync) {
        await sync.ensureFresh(sessionId);
      }
      const rollup = sync && sessionId ? sync.store.rollup(sessionId) : null;
      if (url.pathname === '/rollup') {
        sendJson(res, 200, buildRollupResponse({
          sessionId,
          rollup,
          syncError: sync?.syncError ?? null,
          hasOpenCodeUrl: Boolean(sync),
        }));
        return;
      }
      const view = buildStatusView({
        sessionId,
        locale,
        rollup,
        syncError: sync?.syncError ?? null,
        hasOpenCodeUrl: Boolean(sync),
      });
      sendJson(res, 200, view);
    })().catch((error) => {
      sendJson(res, 500, { message: error instanceof Error ? error.message : 'Internal error' });
    });
  });

  const start = (): Promise<number> =>
    new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(options.port, '127.0.0.1', () => {
        server.off('error', reject);
        const address = server.address();
        resolve(address && typeof address === 'object' ? address.port : options.port);
      });
    });

  const stop = async (): Promise<void> => {
    if (emitTimer !== null) {
      clearTimeout(emitTimer);
      emitTimer = null;
    }
    await sync?.stop();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  };

  return { server, sync, start, stop };
};

const isMain = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(realpathSync(path.resolve(process.argv[1]))).href;
if (isMain) {
  const port = Number(process.env.OPENCHAMBER_SERVICE_PORT);
  const token = process.env.OPENCHAMBER_SERVICE_TOKEN ?? '';
  if (!port || !token) {
    console.error('OPENCHAMBER_SERVICE_PORT and OPENCHAMBER_SERVICE_TOKEN are required');
    process.exit(1);
  }
  const openCodeUrl = process.env.OPENCHAMBER_OPENCODE_URL ?? '';
  const hostCallbackUrl = process.env.OPENCHAMBER_HOST_CALLBACK_URL ?? '';
  const app = createSubtreeCostServer({ port, token, openCodeUrl, hostCallbackUrl });
  void app.start();

  const shutdown = () => {
    void app.stop().finally(() => process.exit(0));
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}
