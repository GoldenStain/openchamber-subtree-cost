// Fetches OpenCode session pages and subscribes to SSE session updates.

import { extractParentId, type SessionRecord, SessionTreeStore } from './tree.ts';

type OpenCodeClientOptions = {
  baseUrl: string;
  token: string;
  pageLimit?: number;
  fetchImpl?: typeof fetch;
  onSyncError?: (message: string | null) => void;
  onTreeChange?: () => void;
};

type WireEvent = {
  type?: unknown;
  created?: unknown;
  data?: unknown;
};

const SESSION_ID_RE = /^ses_[\w-]+$/;
const PAGE_TIMEOUT_MS = 15_000;
const MAX_PAGES = 200;
const SSE_INITIAL_BACKOFF_MS = 1_000;
const SSE_MAX_BACKOFF_MS = 10_000;

const isObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const parseSessionPage = (payload: unknown): { items: SessionRecord[]; nextCursor: string | null } => {
  if (Array.isArray(payload)) {
    return { items: payload.filter(isObject) as SessionRecord[], nextCursor: null };
  }
  if (!isObject(payload)) {
    throw new Error('Unexpected /api/session payload');
  }
  const data = Array.isArray(payload.data) ? (payload.data.filter(isObject) as SessionRecord[]) : [];
  const cursorObj = isObject(payload.cursor) ? payload.cursor : null;
  const next = cursorObj && typeof cursorObj.next === 'string' && cursorObj.next.length > 0 ? cursorObj.next : null;
  return { items: data, nextCursor: next };
};

const unwrapSession = (payload: unknown): SessionRecord | null => {
  if (!isObject(payload)) return null;
  if (isObject(payload.data)) return payload.data as SessionRecord;
  if (typeof payload.id === 'string') return payload as SessionRecord;
  return null;
};

export class OpenCodeSessionSync {
  readonly store = new SessionTreeStore();
  private readonly baseUrl: string;
  private readonly token: string;
  private readonly pageLimit: number;
  private readonly fetchImpl: typeof fetch;
  private readonly onSyncError?: (message: string | null) => void;
  private readonly onTreeChange?: () => void;

  private lastSyncAt = 0;
  private lastError: string | null = null;
  private syncInFlight: Promise<void> | null = null;
  private eventBuffer: WireEvent[] | null = null;
  private sseStopped = false;
  private sseConnected = false;
  private sseAbort: AbortController | null = null;
  private sseLoopPromise: Promise<void> | null = null;

  constructor(options: OpenCodeClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, '');
    this.token = options.token;
    this.pageLimit = options.pageLimit ?? 200;
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.onSyncError = options.onSyncError;
    this.onTreeChange = options.onTreeChange;
  }

  get syncError(): string | null {
    return this.lastError;
  }

  get syncedAt(): number {
    return this.lastSyncAt;
  }

  start(): void {
    if (this.sseLoopPromise) return;
    this.sseStopped = false;
    this.sseLoopPromise = this.runSseLoop();
  }

  async stop(): Promise<void> {
    this.sseStopped = true;
    this.sseAbort?.abort();
    await this.sseLoopPromise?.catch(() => undefined);
    this.sseLoopPromise = null;
  }

  async ensureFresh(sessionId: string | null): Promise<void> {
    const maxAgeMs = this.sseConnected ? 60_000 : 5_000;
    const stale = this.lastSyncAt === 0 || Date.now() - this.lastSyncAt > maxAgeMs;
    const missingRequested = Boolean(sessionId && SESSION_ID_RE.test(sessionId) && !this.store.get(sessionId));
    if (stale || missingRequested) {
      await this.syncAll();
    }
    if (sessionId && SESSION_ID_RE.test(sessionId) && !this.store.get(sessionId)) {
      const single = await this.fetchSingleSession(sessionId).catch(() => null);
      if (single) this.store.upsert(single);
    }
  }

  syncAll(): Promise<void> {
    if (this.syncInFlight) return this.syncInFlight;
    this.syncInFlight = this.performSyncAll().finally(() => {
      this.syncInFlight = null;
    });
    return this.syncInFlight;
  }

  private async performSyncAll(): Promise<void> {
    this.eventBuffer = [];
    try {
      const records: SessionRecord[] = [];
      const seenCursors = new Set<string>();
      let cursor: string | null = null;

      for (let pageIndex = 0; pageIndex < MAX_PAGES; pageIndex += 1) {
        const query = cursor
          ? `/api/session?limit=${this.pageLimit}&cursor=${encodeURIComponent(cursor)}`
          : `/api/session?limit=${this.pageLimit}`;
        const payload = await this.getJson(query);
        const page = parseSessionPage(payload);
        records.push(...page.items);
        if (!page.nextCursor || seenCursors.has(page.nextCursor)) break;
        seenCursors.add(page.nextCursor);
        cursor = page.nextCursor;
      }

      const buffered = this.eventBuffer ?? [];
      this.eventBuffer = null;
      this.store.replaceAll(records);
      for (const event of buffered) {
        this.applyWireEvent(event, { fetchMissing: false });
      }
      this.lastSyncAt = Date.now();
      this.setSyncError(null);
      this.onTreeChange?.();
    } catch (error) {
      this.eventBuffer = null;
      this.setSyncError(error instanceof Error ? error.message : String(error));
    }
  }

  async fetchSingleSession(sessionId: string): Promise<SessionRecord | null> {
    if (!SESSION_ID_RE.test(sessionId)) return null;
    const response = await this.fetchImpl(`${this.baseUrl}/api/session/${encodeURIComponent(sessionId)}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
    });
    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} on /api/session/${sessionId}`);
    }
    return unwrapSession(await response.json());
  }

  private async getJson(path: string): Promise<unknown> {
    const response = await this.fetchImpl(`${this.baseUrl}${path}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} on ${path}`);
    }
    return response.json();
  }

  private setSyncError(message: string | null): void {
    this.lastError = message;
    this.onSyncError?.(message);
  }

  private async runSseLoop(): Promise<void> {
    let backoffMs = SSE_INITIAL_BACKOFF_MS;
    while (!this.sseStopped) {
      const startedAt = Date.now();
      const controller = new AbortController();
      this.sseAbort = controller;
      try {
        const response = await this.fetchImpl(`${this.baseUrl}/api/event`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${this.token}`,
            Accept: 'text/event-stream',
          },
          signal: controller.signal,
        });
        if (!response.ok || !response.body) {
          throw new Error(`SSE HTTP ${response.status}`);
        }
        backoffMs = SSE_INITIAL_BACKOFF_MS;
        this.sseConnected = true;
        await this.readSseStream(response.body);
      } catch {
        if (this.sseStopped) break;
      } finally {
        this.sseConnected = false;
        if (this.sseAbort === controller) this.sseAbort = null;
      }
      if (this.sseStopped) break;
      if (Date.now() - startedAt > 5_000) {
        backoffMs = SSE_INITIAL_BACKOFF_MS;
        void this.syncAll();
      }
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, backoffMs);
        timer.unref?.();
      });
      backoffMs = Math.min(backoffMs * 2, SSE_MAX_BACKOFF_MS);
    }
  }

  private async readSseStream(stream: ReadableStream<Uint8Array>): Promise<void> {
    const reader = stream.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let dataLines: string[] = [];

    const flushFrame = () => {
      if (dataLines.length === 0) return;
      const raw = dataLines.join('\n').trim();
      dataLines = [];
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw) as WireEvent;
        if (this.eventBuffer) this.eventBuffer.push(parsed);
        this.applyWireEvent(parsed, { fetchMissing: true });
      } catch {
        // Ignore malformed or heartbeat frames.
      }
    };

    try {
      while (!this.sseStopped) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let newlineIndex = buffer.indexOf('\n');
        while (newlineIndex !== -1) {
          const line = buffer.slice(0, newlineIndex).replace(/\r$/, '');
          buffer = buffer.slice(newlineIndex + 1);
          if (line === '') {
            flushFrame();
          } else if (line.startsWith('data:')) {
            dataLines.push(line.slice(5).trimStart());
          }
          newlineIndex = buffer.indexOf('\n');
        }
      }
      flushFrame();
    } finally {
      reader.releaseLock();
    }
  }

  applyWireEvent(event: WireEvent, options: { fetchMissing: boolean }): void {
    if (!isObject(event) || typeof event.type !== 'string') return;
    const data = isObject(event.data) ? event.data : {};
    const sessionId = typeof data.sessionID === 'string' ? data.sessionID.trim() : '';
    if (!sessionId) return;
    const created = typeof event.created === 'number' && Number.isFinite(event.created) ? event.created : Date.now();

    let changed = false;
    switch (event.type) {
      case 'session.created': {
        this.store.upsert({
          id: sessionId,
          parentID: typeof data.parentID === 'string' ? data.parentID : undefined,
          title: typeof data.title === 'string' ? data.title : undefined,
          cost: typeof data.cost === 'number' ? data.cost : 0,
          metadata: data.metadata,
          time: { created, updated: created },
        });
        changed = true;
        break;
      }
      case 'session.forked': {
        const parentId = typeof data.parentID === 'string' ? data.parentID.trim() : '';
        if (!parentId) break;
        const patched = this.store.patch(sessionId, (current) => ({
          ...current,
          parentId,
          hasNativeParentId: true,
          updatedAt: created,
        }));
        if (patched) {
          changed = true;
        } else if (options.fetchMissing) {
          void this.fetchSingleSession(sessionId).then((record) => {
            if (record) {
              this.store.upsert(record);
              this.onTreeChange?.();
            }
          }).catch(() => undefined);
        }
        break;
      }
      case 'session.renamed': {
        if (typeof data.title !== 'string') break;
        const title = data.title.trim() || sessionId;
        changed = this.store.patch(sessionId, (current) => ({ ...current, title, updatedAt: created }));
        break;
      }
      case 'session.metadata.updated': {
        const nextParent = extractParentId({ metadata: data.metadata });
        changed = this.store.patch(sessionId, (current) => ({
          ...current,
          parentId: current.hasNativeParentId ? current.parentId : nextParent,
          updatedAt: created,
        }));
        break;
      }
      case 'session.usage.updated': {
        if (typeof data.cost !== 'number' || !Number.isFinite(data.cost)) break;
        const cost = Math.max(0, data.cost);
        const patched = this.store.patch(sessionId, (current) => ({ ...current, cost, updatedAt: created }));
        if (patched) {
          changed = true;
        } else if (options.fetchMissing) {
          void this.fetchSingleSession(sessionId).then((record) => {
            if (record) {
              this.store.upsert(record);
              this.onTreeChange?.();
            }
          }).catch(() => undefined);
        }
        break;
      }
      case 'session.archived': {
        changed = this.store.patch(sessionId, (current) => ({ ...current, archived: true, updatedAt: created }));
        break;
      }
      case 'session.unarchived': {
        changed = this.store.patch(sessionId, (current) => ({ ...current, archived: false, updatedAt: created }));
        break;
      }
      case 'session.deleted': {
        this.store.remove(sessionId);
        changed = true;
        break;
      }
      default:
        break;
    }
    if (changed && options.fetchMissing) {
      this.onTreeChange?.();
    }
  }
}
