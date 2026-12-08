// src/service.ts
import { realpathSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { pathToFileURL } from "node:url";
// node_modules/@openchamber/sdk/dist/scrollbar-style.js
var GUEST_SCROLLING_ATTRIBUTE = "data-oc-scrolling";
var GUEST_SCROLLBAR_CSS = `
:root {
  /* Quiet at rest like the app's own thumbs; hover gives a clear grab target. */
  --oc-scrollbar-thumb: color-mix(in srgb, var(--oc-muted, currentColor) 18%, transparent);
  --oc-scrollbar-thumb-hover: color-mix(in srgb, var(--oc-muted, currentColor) 36%, transparent);
  scrollbar-gutter: stable;
}
* {
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}
:hover, [${GUEST_SCROLLING_ATTRIBUTE}] {
  scrollbar-color: var(--oc-scrollbar-thumb) transparent;
}
/* Chromium's standard scrollbar properties otherwise override its pseudo-elements. */
@supports selector(::-webkit-scrollbar) {
  *, :hover, [${GUEST_SCROLLING_ATTRIBUTE}] { scrollbar-width: auto; scrollbar-color: auto; }
  ::-webkit-scrollbar { width: 6px; height: 6px; background: transparent; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: transparent;
    border-radius: 999px;
    min-width: 24px;
    min-height: 24px;
  }
  :hover::-webkit-scrollbar-thumb, [${GUEST_SCROLLING_ATTRIBUTE}]::-webkit-scrollbar-thumb { background: var(--oc-scrollbar-thumb); }
  ::-webkit-scrollbar-thumb:hover { background: var(--oc-scrollbar-thumb-hover); }
  ::-webkit-scrollbar-corner { background: transparent; }
  ::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
}
@media (forced-colors: active) {
  *, :hover, [${GUEST_SCROLLING_ATTRIBUTE}] { scrollbar-color: auto; }
  ::-webkit-scrollbar-thumb, ::-webkit-scrollbar-thumb:hover { background: CanvasText; }
}
`;
function installGuestScrollbarActivity(doc) {
  const root = doc.documentElement;
  if (root.hasAttribute("data-oc-scrollbar-activity"))
    return;
  root.setAttribute("data-oc-scrollbar-activity", "");
  const timers = new WeakMap;
  doc.addEventListener("scroll", (event) => {
    const target = event.target === doc ? root : event.target;
    if (!(target instanceof Element))
      return;
    if (!target.hasAttribute("data-oc-scrolling"))
      target.setAttribute("data-oc-scrolling", "");
    const pending = timers.get(target);
    if (pending !== undefined)
      clearTimeout(pending);
    timers.set(target, setTimeout(() => {
      timers.delete(target);
      target.removeAttribute("data-oc-scrolling");
    }, 1000));
  }, { capture: true, passive: true });
}
var GUEST_SCROLLBAR_SCRIPT = `(${installGuestScrollbarActivity.toString()})(document);`;
// node_modules/@openchamber/sdk/dist/manifest.js
var GUEST_PROVIDER_LOGO_BYTES_MAX = 1024 * 1024;
var TRACKER_URL_TOKENS = ["{id}", "{segment}", "{segments+}"];
var TRACKER_URL_TOKEN_SET = new Set(TRACKER_URL_TOKENS);
// node_modules/@openchamber/sdk/dist/session-events.js
var GUEST_SESSION_EVENT_TYPES = [
  "turn-finished",
  "turn-failed",
  "permission-asked",
  "question-asked",
  "turn-started",
  "session-created",
  "session-archived",
  "session-deleted"
];
var SESSION_EVENTS_IDLE_MS = 10 * 60000;
var EVENT_TYPES = new Set(GUEST_SESSION_EVENT_TYPES);
// node_modules/@openchamber/sdk/dist/service-host.js
var SERVICE_HOST_PATH = "/service/call";
var OPENCHAMBER_HOST_CALLBACK_URL_ENV = "OPENCHAMBER_HOST_CALLBACK_URL";
var SERVICE_HOST_TIMEOUT_MS = 30000;
var SERVICE_SCHEDULE_IDLE_MS = 10 * 60000;
var MENTIONS_IDLE_MS = 10 * 60000;
class ServiceHostError extends Error {
  code;
  status;
  constructor(message, code, status) {
    super(message);
    this.name = "ServiceHostError";
    this.code = code;
    this.status = status;
  }
}
var createServiceHost = ({ env }) => {
  const call = async (method, input) => {
    const base = env[OPENCHAMBER_HOST_CALLBACK_URL_ENV];
    const token = env.OPENCHAMBER_SERVICE_TOKEN;
    if (!base || !token)
      throw new ServiceHostError("This service was not started by OpenChamber.", "HOST_UNAVAILABLE", 0);
    let response;
    try {
      response = await fetch(`${base.replace(/\/+$/, "")}${SERVICE_HOST_PATH}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ method, input }),
        signal: AbortSignal.timeout(SERVICE_HOST_TIMEOUT_MS)
      });
    } catch {
      throw new ServiceHostError("OpenChamber did not answer.", "HOST_UNAVAILABLE", 0);
    }
    const body = await response.json().catch(() => null);
    if (response.ok && body?.result !== undefined)
      return body.result;
    throw new ServiceHostError(body?.error?.message ?? `OpenChamber answered HTTP ${response.status}.`, body?.error?.code ?? "HOST_UNAVAILABLE", response.status);
  };
  return {
    sessions: {
      start: (input) => call("sessions.start", input),
      send: (sessionId, prompt) => call("sessions.send", { sessionId, prompt }),
      retry: (sessionId) => call("sessions.retry", { sessionId }),
      status: (sessionId) => call("sessions.status", { sessionId }),
      lastReply: (sessionId) => call("sessions.lastReply", { sessionId }),
      stop: (sessionId) => call("sessions.stop", { sessionId }),
      answerPermission: (sessionId, requestId, answer) => call("sessions.answerPermission", { sessionId, requestId, ...answer }),
      answerForm: (sessionId, formId, values, message) => call("sessions.answerForm", { sessionId, formId, values, ...message === undefined ? {} : { message } })
    },
    setInstructions: (directory, text) => call("instructions.set", { directory, text }),
    emit: (topic, data) => call("panels.emit", { topic, data }),
    readSettings: () => call("settings.read", {}).then(({ settings }) => settings),
    needsConfiguration: (message) => call("status.set", { needsConfiguration: message }),
    setMark: (target, mark) => call("marks.set", { target, mark }),
    providerAccounts: {
      list: () => call("providerAccounts.list", {}).then(({ providers }) => providers),
      activate: (input) => call("providerAccounts.activate", input)
    }
  };
};
// node_modules/@openchamber/sdk/dist/file-editor.js
var patternExpressions = new Map;
// node_modules/@openchamber/sdk/dist/contract.js
var GUEST_FILE_STAT_KINDS = ["file", "directory", "other", "missing"];
var GUEST_GENERATE_LATE_KEEP_MS = 60 * 60000;
var HOST_REQUEST_ERROR_CODES = [
  "HOST_UNAVAILABLE",
  "HOST_TIMEOUT",
  "HOST_REJECTED",
  "DISCONNECTED",
  "DISABLED",
  "BAD_PATH",
  "NO_INTEGRATION",
  "NO_SERVICE",
  "SERVICE_FAILED",
  "REQUEST_FAILED",
  "RESPONSE_TOO_LARGE",
  "NO_SESSION",
  "SESSION_BUSY",
  "NOT_GRANTED",
  "NO_DIRECTORY",
  "NOT_FOUND",
  "FILE_TOO_LARGE",
  "DENIED",
  "NO_MODEL",
  "MODEL_FAILED",
  "UNSUPPORTED"
];
var SERVICE_STATUS_VALUES = ["stopped", "starting", "ready", "failed"];
var hostRequestErrorCodeSet = new Set(HOST_REQUEST_ERROR_CODES);
var serviceStatusSet = new Set(SERVICE_STATUS_VALUES);
var fileStatKindSet = new Set(GUEST_FILE_STAT_KINDS);
var HOST_PUSH_TYPES = new Set([
  "workspace",
  "shells",
  "ready",
  "directory",
  "session",
  "connection",
  "settings",
  "session-lifecycle",
  "item",
  "resolve",
  "action",
  "service-event",
  "status-control-event",
  "popover-closed",
  "file-open",
  "file-snapshot",
  "file-saved",
  "generate-late",
  "microphone-audio",
  "microphone-ended"
]);
// node_modules/@openchamber/sdk/dist/service-providers.js
var BROWSER_CONTROL_ACTIONS = [
  "browser.open",
  "browser.snapshot",
  "browser.click",
  "browser.type",
  "browser.select",
  "browser.scroll",
  "browser.back",
  "browser.forward",
  "browser.inspect",
  "browser.capture",
  "browser.resize",
  "browser.close"
];
var BROWSER_PROVIDER_IDLE_MS = 10 * 60000;
var CONTROL_ACTIONS = new Set(BROWSER_CONTROL_ACTIONS);
var SOURCE_CONTROL_PROVIDER_IDLE_MS = 10 * 60000;
var NOTIFICATIONS_PROVIDER_IDLE_MS = 10 * 60000;
var TRACKER_PROVIDER_IDLE_MS = 10 * 60000;
var QUOTA_PROVIDER_IDLE_MS = 10 * 60000;
// node_modules/@openchamber/sdk/dist/service-surface.js
var SURFACE_CONTROLLERS = ["none", "agent", "user"];
var CONTROLLERS = new Set(SURFACE_CONTROLLERS);
// src/tree.ts
var MAX_ROWS = 16;
var HEADER_ROW_COUNT = 3;
var MAX_LABEL_CHARS = 60;
var MAX_TOOLTIP_CHARS = 200;
var MAX_NOTE_CHARS = 300;
var LINKED_KINDS = new Set(["operator-child", "workflow-agent"]);
var isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var asFiniteCost = (value) => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : 0;
var asTimestamp = (value) => typeof value === "number" && Number.isFinite(value) ? value : 0;
var clampText = (value, max) => {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= max)
    return normalized;
  if (max <= 1)
    return normalized.slice(0, max);
  return `${normalized.slice(0, max - 1)}…`;
};
var trimZeros = (value) => value.includes(".") ? value.replace(/0+$/, "").replace(/\.$/, "") : value;
var formatCost = (cost) => {
  const safe = Number.isFinite(cost) && cost > 0 ? cost : 0;
  return `$${trimZeros(safe.toFixed(4))}`;
};
var extractParentId = (record) => {
  if (typeof record.parentID === "string" && record.parentID.trim().length > 0) {
    return record.parentID.trim();
  }
  if (!isObject(record.metadata) || !isObject(record.metadata.openchamber)) {
    return null;
  }
  const oc = record.metadata.openchamber;
  if (oc.kind === "workflow-agent" && oc.parentKind === "run") {
    return null;
  }
  if (typeof oc.kind === "string" && LINKED_KINDS.has(oc.kind) && typeof oc.parentID === "string" && oc.parentID.trim().length > 0) {
    return oc.parentID.trim();
  }
  return null;
};
var normalizeSession = (record) => {
  if (typeof record.id !== "string" || record.id.trim().length === 0) {
    return null;
  }
  const id = record.id.trim();
  const title = typeof record.title === "string" && record.title.trim().length > 0 ? record.title.trim() : id;
  const updatedAt = asTimestamp(record.time?.updated) || asTimestamp(record.time?.created);
  const archived = typeof record.time?.archived === "number" && Number.isFinite(record.time.archived);
  const hasNativeParentId = typeof record.parentID === "string" && record.parentID.trim().length > 0;
  return {
    id,
    parentId: extractParentId(record),
    hasNativeParentId,
    title,
    cost: asFiniteCost(record.cost),
    updatedAt,
    archived
  };
};

class SessionTreeStore {
  sessions = new Map;
  childrenByParent = new Map;
  get size() {
    return this.sessions.size;
  }
  get(sessionId) {
    return this.sessions.get(sessionId);
  }
  replaceAll(records) {
    const nextSessions = new Map;
    const nextChildren = new Map;
    for (const record of records) {
      const normalized = normalizeSession(record);
      if (!normalized)
        continue;
      nextSessions.set(normalized.id, normalized);
      if (normalized.parentId && normalized.parentId !== normalized.id) {
        let kids = nextChildren.get(normalized.parentId);
        if (!kids) {
          kids = new Set;
          nextChildren.set(normalized.parentId, kids);
        }
        kids.add(normalized.id);
      }
    }
    this.sessions = nextSessions;
    this.childrenByParent = nextChildren;
  }
  upsert(record) {
    const normalized = normalizeSession(record);
    if (!normalized)
      return;
    const previous = this.sessions.get(normalized.id);
    if (previous?.parentId && previous.parentId !== normalized.parentId) {
      this.unlinkChild(previous.parentId, normalized.id);
    }
    this.sessions.set(normalized.id, normalized);
    if (normalized.parentId && normalized.parentId !== normalized.id) {
      this.linkChild(normalized.parentId, normalized.id);
    }
  }
  patch(sessionId, updater) {
    const current = this.sessions.get(sessionId);
    if (!current)
      return false;
    const next = updater(current);
    if (current.parentId && current.parentId !== next.parentId) {
      this.unlinkChild(current.parentId, sessionId);
    }
    this.sessions.set(sessionId, next);
    if (next.parentId && next.parentId !== sessionId) {
      this.linkChild(next.parentId, sessionId);
    }
    return true;
  }
  remove(sessionId) {
    const existing = this.sessions.get(sessionId);
    if (!existing)
      return;
    if (existing.parentId) {
      this.unlinkChild(existing.parentId, sessionId);
    }
    this.sessions.delete(sessionId);
  }
  rollup(sessionId) {
    const root = this.sessions.get(sessionId);
    if (!root)
      return null;
    const visited = new Set([sessionId]);
    const statsById = new Map;
    const directChildren = [];
    let subagentCost = 0;
    let subagentCount = 0;
    const collectStats = (nodeId) => {
      if (visited.has(nodeId))
        return { subtreeCost: 0, totalCount: 0 };
      visited.add(nodeId);
      const node = this.sessions.get(nodeId);
      if (!node)
        return { subtreeCost: 0, totalCount: 0 };
      let cost = node.cost;
      let count = 1;
      for (const kidId of this.childrenByParent.get(nodeId) ?? []) {
        const sub = collectStats(kidId);
        cost += sub.subtreeCost;
        count += sub.totalCount;
      }
      statsById.set(nodeId, { subtreeCost: cost, descendantCount: count - 1 });
      return { subtreeCost: cost, totalCount: count };
    };
    const compareIds = (leftId, rightId) => {
      const leftStats = statsById.get(leftId);
      const rightStats = statsById.get(rightId);
      const leftCost = leftStats?.subtreeCost ?? 0;
      const rightCost = rightStats?.subtreeCost ?? 0;
      if (rightCost !== leftCost)
        return rightCost - leftCost;
      const leftSession = this.sessions.get(leftId);
      const rightSession = this.sessions.get(rightId);
      const leftUpdated = leftSession?.updatedAt ?? 0;
      const rightUpdated = rightSession?.updatedAt ?? 0;
      if (rightUpdated !== leftUpdated)
        return rightUpdated - leftUpdated;
      return leftId.localeCompare(rightId);
    };
    const directIds = Array.from(this.childrenByParent.get(sessionId) ?? []);
    for (const childId of directIds) {
      const child = this.sessions.get(childId);
      if (!child || visited.has(childId))
        continue;
      const stats = collectStats(childId);
      directChildren.push({
        session: child,
        subtreeCost: stats.subtreeCost,
        descendantCount: stats.totalCount - 1
      });
      subagentCost += stats.subtreeCost;
      subagentCount += stats.totalCount;
    }
    directChildren.sort((left, right) => compareIds(left.session.id, right.session.id));
    const allNodes = [];
    const emitted = new Set([sessionId]);
    const emitSubtree = (parentId, depth) => {
      const childIds = Array.from(this.childrenByParent.get(parentId) ?? []).filter((id) => !emitted.has(id) && this.sessions.has(id)).sort(compareIds);
      for (const childId of childIds) {
        emitted.add(childId);
        const node = this.sessions.get(childId);
        const stats = statsById.get(childId);
        if (!node || !stats)
          continue;
        allNodes.push({
          id: node.id,
          parentId: node.parentId,
          title: node.title,
          ownCost: node.cost,
          subtreeCost: stats.subtreeCost,
          descendantCount: stats.descendantCount,
          depth,
          archived: node.archived,
          updatedAt: node.updatedAt
        });
        emitSubtree(childId, depth + 1);
      }
    };
    emitSubtree(sessionId, 0);
    const ownCost = root.cost;
    const totalCost = ownCost + subagentCost;
    return {
      root,
      totalCost,
      ownCost,
      subagentCost,
      subagentCount,
      directChildren,
      allNodes
    };
  }
  linkChild(parentId, childId) {
    let kids = this.childrenByParent.get(parentId);
    if (!kids) {
      kids = new Set;
      this.childrenByParent.set(parentId, kids);
    }
    kids.add(childId);
  }
  unlinkChild(parentId, childId) {
    const kids = this.childrenByParent.get(parentId);
    if (!kids)
      return;
    kids.delete(childId);
    if (kids.size === 0)
      this.childrenByParent.delete(parentId);
  }
}
var buildRollupResponse = ({
  sessionId,
  rollup,
  syncError,
  hasOpenCodeUrl
}) => ({
  ok: true,
  hasOpenCodeUrl,
  sessionId,
  syncError,
  root: rollup ? {
    id: rollup.root.id,
    title: rollup.root.title,
    ownCost: rollup.ownCost,
    totalCost: rollup.totalCost,
    subagentCost: rollup.subagentCost,
    subagentCount: rollup.subagentCount
  } : null,
  items: rollup ? rollup.allNodes : []
});
var isZh = (locale) => locale.toLowerCase().startsWith("zh");
var buildStatusView = ({
  sessionId,
  locale,
  rollup,
  syncError,
  hasOpenCodeUrl
}) => {
  const zh = isZh(locale);
  const controls = [
    { kind: "button", id: "refresh", label: zh ? "刷新" : "Refresh" }
  ];
  if (!hasOpenCodeUrl) {
    return {
      rows: [
        {
          kind: "note",
          id: "missing-opencode",
          tone: "warning",
          text: clampText(zh ? "未注入 OPENCHAMBER_OPENCODE_URL，请在 Settings -> Extensions 中授予 OpenCode 读取权限。" : "OPENCHAMBER_OPENCODE_URL is missing. Grant OpenCode read access in Settings -> Extensions.", MAX_NOTE_CHARS)
        }
      ],
      controls
    };
  }
  if (!sessionId) {
    return {
      rows: [
        {
          kind: "note",
          id: "no-session",
          tone: "muted",
          text: clampText(zh ? "选择或开始一个会话以查看精确子树开销。" : "Select or start a session to inspect subtree cost.", MAX_NOTE_CHARS)
        }
      ],
      controls
    };
  }
  if (!rollup) {
    return {
      rows: [
        {
          kind: "note",
          id: syncError ? "sync-error" : "not-found",
          tone: syncError ? "error" : "muted",
          text: clampText(syncError ? zh ? `读取 OpenCode 会话失败：${syncError}` : `Failed to query OpenCode sessions: ${syncError}` : zh ? `在 OpenCode 中未找到会话 ${sessionId}。` : `Session ${sessionId} was not found in OpenCode.`, MAX_NOTE_CHARS)
        }
      ],
      controls
    };
  }
  const totalTone = rollup.totalCost > 0 ? "accent" : "muted";
  const rows = [
    {
      kind: "line",
      id: "total",
      icon: "money-dollar-circle",
      label: zh ? "总开销" : "Total",
      value: formatCost(rollup.totalCost),
      valueTone: totalTone,
      ...rollup.subagentCount > 0 ? { badge: { label: zh ? `${rollup.subagentCount} 个子会话` : `${rollup.subagentCount} sub`, tone: "info" } } : {},
      tooltip: clampText(zh ? "来自 OpenCode /api/session 的精确汇总：当前会话 + 所有子智能体 / operator-child / workflow-agent。" : "Authoritative rollup from OpenCode /api/session: current session plus all descendant subagents.", MAX_TOOLTIP_CHARS)
    },
    {
      kind: "line",
      id: "own",
      icon: "chat-4",
      label: zh ? "当前会话" : "Session",
      value: formatCost(rollup.ownCost),
      valueTone: rollup.ownCost > 0 ? "default" : "muted",
      tooltip: clampText(`${rollup.root.title} (${rollup.root.id})`, MAX_TOOLTIP_CHARS)
    },
    {
      kind: "line",
      id: "subagents",
      icon: "robot",
      label: zh ? "子智能体汇总" : "Subagents",
      value: formatCost(rollup.subagentCost),
      valueTone: rollup.subagentCost > 0 ? "default" : "muted",
      ...rollup.subagentCount > 0 ? { badge: { label: String(rollup.directChildren.length), tone: "muted" } } : {},
      tooltip: clampText(zh ? `直属子会话 ${rollup.directChildren.length} 个，后代子会话共 ${rollup.subagentCount} 个。` : `${rollup.directChildren.length} direct children, ${rollup.subagentCount} total descendants.`, MAX_TOOLTIP_CHARS)
    }
  ];
  const hasSyncWarning = Boolean(syncError);
  const reserveOverflowOrWarning = hasSyncWarning ? 1 : 0;
  const maxDirectRows = MAX_ROWS - HEADER_ROW_COUNT - reserveOverflowOrWarning;
  const needsOverflowNote = rollup.directChildren.length > maxDirectRows;
  const visibleCount = needsOverflowNote ? maxDirectRows - 1 : rollup.directChildren.length;
  for (let index = 0;index < visibleCount; index += 1) {
    const item = rollup.directChildren[index];
    if (!item)
      continue;
    const label = clampText(item.session.title, MAX_LABEL_CHARS) || item.session.id.slice(0, MAX_LABEL_CHARS);
    const archivedTag = item.session.archived ? zh ? " · 已归档" : " · archived" : "";
    const descTag = item.descendantCount > 0 ? zh ? ` · 含 ${item.descendantCount} 孙会话` : ` · +${item.descendantCount} nested` : "";
    rows.push({
      kind: "line",
      id: `child-${index}`,
      icon: "git-branch",
      dot: item.subtreeCost > 0 ? "accent" : "muted",
      label,
      ...item.descendantCount > 0 ? { badge: { label: `+${item.descendantCount}`, tone: "muted" } } : {},
      value: formatCost(item.subtreeCost),
      valueTone: item.subtreeCost > 0 ? "default" : "muted",
      tooltip: clampText(`${item.session.title} (${item.session.id}) · own ${formatCost(item.session.cost)}${descTag}${archivedTag}`, MAX_TOOLTIP_CHARS)
    });
  }
  if (needsOverflowNote) {
    const hidden = rollup.directChildren.slice(visibleCount);
    const hiddenCost = hidden.reduce((sum, entry) => sum + entry.subtreeCost, 0);
    rows.push({
      kind: "note",
      id: "more-children",
      tone: "muted",
      text: clampText(zh ? `其余 ${hidden.length} 个子会话合计 ${formatCost(hiddenCost)}` : `+${hidden.length} more direct children totaling ${formatCost(hiddenCost)}`, MAX_NOTE_CHARS)
    });
  }
  if (hasSyncWarning && rows.length < MAX_ROWS) {
    rows.push({
      kind: "note",
      id: "sync-warning",
      tone: "warning",
      text: clampText(zh ? `后台刷新异常（显示缓存）：${syncError}` : `Background sync error (cached): ${syncError}`, MAX_NOTE_CHARS)
    });
  }
  return { rows, controls };
};

// src/opencode-client.ts
var SESSION_ID_RE = /^ses_[\w-]+$/;
var PAGE_TIMEOUT_MS = 15000;
var MAX_PAGES = 200;
var SSE_INITIAL_BACKOFF_MS = 1000;
var SSE_MAX_BACKOFF_MS = 1e4;
var isObject2 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var parseSessionPage = (payload) => {
  if (Array.isArray(payload)) {
    return { items: payload.filter(isObject2), nextCursor: null };
  }
  if (!isObject2(payload)) {
    throw new Error("Unexpected /api/session payload");
  }
  const data = Array.isArray(payload.data) ? payload.data.filter(isObject2) : [];
  const cursorObj = isObject2(payload.cursor) ? payload.cursor : null;
  const next = cursorObj && typeof cursorObj.next === "string" && cursorObj.next.length > 0 ? cursorObj.next : null;
  return { items: data, nextCursor: next };
};
var unwrapSession = (payload) => {
  if (!isObject2(payload))
    return null;
  if (isObject2(payload.data))
    return payload.data;
  if (typeof payload.id === "string")
    return payload;
  return null;
};

class OpenCodeSessionSync {
  store = new SessionTreeStore;
  baseUrl;
  token;
  pageLimit;
  fetchImpl;
  onSyncError;
  onTreeChange;
  lastSyncAt = 0;
  lastError = null;
  syncInFlight = null;
  eventBuffer = null;
  sseStopped = false;
  sseConnected = false;
  sseAbort = null;
  sseLoopPromise = null;
  constructor(options) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, "");
    this.token = options.token;
    this.pageLimit = options.pageLimit ?? 200;
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.onSyncError = options.onSyncError;
    this.onTreeChange = options.onTreeChange;
  }
  get syncError() {
    return this.lastError;
  }
  get syncedAt() {
    return this.lastSyncAt;
  }
  start() {
    if (this.sseLoopPromise)
      return;
    this.sseStopped = false;
    this.sseLoopPromise = this.runSseLoop();
  }
  async stop() {
    this.sseStopped = true;
    this.sseAbort?.abort();
    await this.sseLoopPromise?.catch(() => {
      return;
    });
    this.sseLoopPromise = null;
  }
  async ensureFresh(sessionId) {
    const maxAgeMs = this.sseConnected ? 60000 : 5000;
    const stale = this.lastSyncAt === 0 || Date.now() - this.lastSyncAt > maxAgeMs;
    const missingRequested = Boolean(sessionId && SESSION_ID_RE.test(sessionId) && !this.store.get(sessionId));
    if (stale || missingRequested) {
      await this.syncAll();
    }
    if (sessionId && SESSION_ID_RE.test(sessionId) && !this.store.get(sessionId)) {
      const single = await this.fetchSingleSession(sessionId).catch(() => null);
      if (single)
        this.store.upsert(single);
    }
  }
  syncAll() {
    if (this.syncInFlight)
      return this.syncInFlight;
    this.syncInFlight = this.performSyncAll().finally(() => {
      this.syncInFlight = null;
    });
    return this.syncInFlight;
  }
  async performSyncAll() {
    this.eventBuffer = [];
    try {
      const records = [];
      const seenCursors = new Set;
      let cursor = null;
      for (let pageIndex = 0;pageIndex < MAX_PAGES; pageIndex += 1) {
        const query = cursor ? `/api/session?limit=${this.pageLimit}&cursor=${encodeURIComponent(cursor)}` : `/api/session?limit=${this.pageLimit}`;
        const payload = await this.getJson(query);
        const page = parseSessionPage(payload);
        records.push(...page.items);
        if (!page.nextCursor || seenCursors.has(page.nextCursor))
          break;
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
  async fetchSingleSession(sessionId) {
    if (!SESSION_ID_RE.test(sessionId))
      return null;
    const response = await this.fetchImpl(`${this.baseUrl}/api/session/${encodeURIComponent(sessionId)}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(PAGE_TIMEOUT_MS)
    });
    if (response.status === 404)
      return null;
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} on /api/session/${sessionId}`);
    }
    return unwrapSession(await response.json());
  }
  async getJson(path) {
    const response = await this.fetchImpl(`${this.baseUrl}${path}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(PAGE_TIMEOUT_MS)
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} on ${path}`);
    }
    return response.json();
  }
  setSyncError(message) {
    this.lastError = message;
    this.onSyncError?.(message);
  }
  async runSseLoop() {
    let backoffMs = SSE_INITIAL_BACKOFF_MS;
    while (!this.sseStopped) {
      const startedAt = Date.now();
      const controller = new AbortController;
      this.sseAbort = controller;
      try {
        const response = await this.fetchImpl(`${this.baseUrl}/api/event`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${this.token}`,
            Accept: "text/event-stream"
          },
          signal: controller.signal
        });
        if (!response.ok || !response.body) {
          throw new Error(`SSE HTTP ${response.status}`);
        }
        backoffMs = SSE_INITIAL_BACKOFF_MS;
        this.sseConnected = true;
        await this.readSseStream(response.body);
      } catch {
        if (this.sseStopped)
          break;
      } finally {
        this.sseConnected = false;
        if (this.sseAbort === controller)
          this.sseAbort = null;
      }
      if (this.sseStopped)
        break;
      if (Date.now() - startedAt > 5000) {
        backoffMs = SSE_INITIAL_BACKOFF_MS;
        this.syncAll();
      }
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, backoffMs);
        timer.unref?.();
      });
      backoffMs = Math.min(backoffMs * 2, SSE_MAX_BACKOFF_MS);
    }
  }
  async readSseStream(stream) {
    const reader = stream.getReader();
    const decoder = new TextDecoder;
    let buffer = "";
    let dataLines = [];
    const flushFrame = () => {
      if (dataLines.length === 0)
        return;
      const raw = dataLines.join(`
`).trim();
      dataLines = [];
      if (!raw)
        return;
      try {
        const parsed = JSON.parse(raw);
        if (this.eventBuffer)
          this.eventBuffer.push(parsed);
        this.applyWireEvent(parsed, { fetchMissing: true });
      } catch {}
    };
    try {
      while (!this.sseStopped) {
        const { done, value } = await reader.read();
        if (done)
          break;
        buffer += decoder.decode(value, { stream: true });
        let newlineIndex = buffer.indexOf(`
`);
        while (newlineIndex !== -1) {
          const line = buffer.slice(0, newlineIndex).replace(/\r$/, "");
          buffer = buffer.slice(newlineIndex + 1);
          if (line === "") {
            flushFrame();
          } else if (line.startsWith("data:")) {
            dataLines.push(line.slice(5).trimStart());
          }
          newlineIndex = buffer.indexOf(`
`);
        }
      }
      flushFrame();
    } finally {
      reader.releaseLock();
    }
  }
  applyWireEvent(event, options) {
    if (!isObject2(event) || typeof event.type !== "string")
      return;
    const data = isObject2(event.data) ? event.data : {};
    const sessionId = typeof data.sessionID === "string" ? data.sessionID.trim() : "";
    if (!sessionId)
      return;
    const created = typeof event.created === "number" && Number.isFinite(event.created) ? event.created : Date.now();
    let changed = false;
    switch (event.type) {
      case "session.created": {
        this.store.upsert({
          id: sessionId,
          parentID: typeof data.parentID === "string" ? data.parentID : undefined,
          title: typeof data.title === "string" ? data.title : undefined,
          cost: typeof data.cost === "number" ? data.cost : 0,
          metadata: data.metadata,
          time: { created, updated: created }
        });
        changed = true;
        break;
      }
      case "session.forked": {
        const parentId = typeof data.parentID === "string" ? data.parentID.trim() : "";
        if (!parentId)
          break;
        const patched = this.store.patch(sessionId, (current) => ({
          ...current,
          parentId,
          hasNativeParentId: true,
          updatedAt: created
        }));
        if (patched) {
          changed = true;
        } else if (options.fetchMissing) {
          this.fetchSingleSession(sessionId).then((record) => {
            if (record) {
              this.store.upsert(record);
              this.onTreeChange?.();
            }
          }).catch(() => {
            return;
          });
        }
        break;
      }
      case "session.renamed": {
        if (typeof data.title !== "string")
          break;
        const title = data.title.trim() || sessionId;
        changed = this.store.patch(sessionId, (current) => ({ ...current, title, updatedAt: created }));
        break;
      }
      case "session.metadata.updated": {
        const nextParent = extractParentId({ metadata: data.metadata });
        changed = this.store.patch(sessionId, (current) => ({
          ...current,
          parentId: current.hasNativeParentId ? current.parentId : nextParent,
          updatedAt: created
        }));
        break;
      }
      case "session.usage.updated": {
        if (typeof data.cost !== "number" || !Number.isFinite(data.cost))
          break;
        const cost = Math.max(0, data.cost);
        const patched = this.store.patch(sessionId, (current) => ({ ...current, cost, updatedAt: created }));
        if (patched) {
          changed = true;
        } else if (options.fetchMissing) {
          this.fetchSingleSession(sessionId).then((record) => {
            if (record) {
              this.store.upsert(record);
              this.onTreeChange?.();
            }
          }).catch(() => {
            return;
          });
        }
        break;
      }
      case "session.archived": {
        changed = this.store.patch(sessionId, (current) => ({ ...current, archived: true, updatedAt: created }));
        break;
      }
      case "session.unarchived": {
        changed = this.store.patch(sessionId, (current) => ({ ...current, archived: false, updatedAt: created }));
        break;
      }
      case "session.deleted": {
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

// src/service.ts
var readJsonBody = (req) => new Promise((resolve, reject) => {
  const chunks = [];
  let total = 0;
  req.on("data", (chunk) => {
    total += chunk.length;
    if (total > 64000) {
      reject(new Error("Request body too large"));
      req.destroy();
      return;
    }
    chunks.push(chunk);
  });
  req.on("end", () => {
    const text = Buffer.concat(chunks).toString("utf8").trim();
    if (!text) {
      resolve({});
      return;
    }
    try {
      resolve(JSON.parse(text));
    } catch {
      reject(new Error("Invalid JSON body"));
    }
  });
  req.on("error", reject);
});
var sendJson = (res, status, body) => {
  res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
};
var createSubtreeCostServer = (options) => {
  const openCodeUrl = options.openCodeUrl?.trim() ?? "";
  const hostCallbackUrl = options.hostCallbackUrl?.trim() ?? "";
  const serviceHost = hostCallbackUrl ? createServiceHost({
    env: {
      OPENCHAMBER_HOST_CALLBACK_URL: hostCallbackUrl,
      OPENCHAMBER_SERVICE_TOKEN: options.token
    }
  }) : null;
  let lastEmitAt = 0;
  let emitTimer = null;
  const emitTreeUpdated = () => {
    if (!serviceHost)
      return;
    const now = Date.now();
    const waitMs = Math.max(0, 350 - (now - lastEmitAt));
    if (waitMs === 0) {
      lastEmitAt = now;
      serviceHost.emit("tree-updated", { at: now }).catch(() => {
        return;
      });
      return;
    }
    if (emitTimer !== null)
      return;
    emitTimer = setTimeout(() => {
      emitTimer = null;
      lastEmitAt = Date.now();
      serviceHost.emit("tree-updated", { at: lastEmitAt }).catch(() => {
        return;
      });
    }, waitMs);
    emitTimer.unref?.();
  };
  const sync = openCodeUrl ? new OpenCodeSessionSync({
    baseUrl: openCodeUrl,
    token: options.token,
    fetchImpl: options.fetchImpl,
    onTreeChange: emitTreeUpdated
  }) : null;
  if (sync) {
    sync.start();
  }
  const server = http.createServer((req, res) => {
    if (req.headers.authorization !== `Bearer ${options.token}`) {
      sendJson(res, 401, { error: "unauthorized" });
      return;
    }
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    if (url.pathname === "/health" && req.method === "GET") {
      sendJson(res, 200, { ok: true });
      return;
    }
    if (url.pathname !== "/status" && url.pathname !== "/rollup") {
      sendJson(res, 404, { error: "not-found" });
      return;
    }
    const sessionIdParam = url.searchParams.get("sessionId")?.trim() ?? "";
    const sessionId = sessionIdParam.length > 0 ? sessionIdParam : null;
    const locale = url.searchParams.get("locale")?.trim() || "en";
    if (req.method === "POST") {
      readJsonBody(req).then(async (body) => {
        const actionId = body && typeof body === "object" && "id" in body ? String(body.id) : "";
        if (actionId !== "refresh") {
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
      }).catch((error) => {
        sendJson(res, 400, { message: error instanceof Error ? error.message : "Bad request" });
      });
      return;
    }
    if (req.method !== "GET") {
      sendJson(res, 405, { error: "method-not-allowed" });
      return;
    }
    (async () => {
      if (sync) {
        await sync.ensureFresh(sessionId);
      }
      const rollup = sync && sessionId ? sync.store.rollup(sessionId) : null;
      if (url.pathname === "/rollup") {
        sendJson(res, 200, buildRollupResponse({
          sessionId,
          rollup,
          syncError: sync?.syncError ?? null,
          hasOpenCodeUrl: Boolean(sync)
        }));
        return;
      }
      const view = buildStatusView({
        sessionId,
        locale,
        rollup,
        syncError: sync?.syncError ?? null,
        hasOpenCodeUrl: Boolean(sync)
      });
      sendJson(res, 200, view);
    })().catch((error) => {
      sendJson(res, 500, { message: error instanceof Error ? error.message : "Internal error" });
    });
  });
  const start = () => new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(options.port, "127.0.0.1", () => {
      server.off("error", reject);
      const address = server.address();
      resolve(address && typeof address === "object" ? address.port : options.port);
    });
  });
  const stop = async () => {
    if (emitTimer !== null) {
      clearTimeout(emitTimer);
      emitTimer = null;
    }
    await sync?.stop();
    await new Promise((resolve) => server.close(() => resolve()));
  };
  return { server, sync, start, stop };
};
var isMain = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(realpathSync(path.resolve(process.argv[1]))).href;
if (isMain) {
  const port = Number(process.env.OPENCHAMBER_SERVICE_PORT);
  const token = process.env.OPENCHAMBER_SERVICE_TOKEN ?? "";
  if (!port || !token) {
    console.error("OPENCHAMBER_SERVICE_PORT and OPENCHAMBER_SERVICE_TOKEN are required");
    process.exit(1);
  }
  const openCodeUrl = process.env.OPENCHAMBER_OPENCODE_URL ?? "";
  const hostCallbackUrl = process.env.OPENCHAMBER_HOST_CALLBACK_URL ?? "";
  const app = createSubtreeCostServer({ port, token, openCodeUrl, hostCallbackUrl });
  app.start();
  const shutdown = () => {
    app.stop().finally(() => process.exit(0));
  };
  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);
}
export {
  createSubtreeCostServer
};
