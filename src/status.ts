// Renders the scrollable Work Status Subtree Cost section and opens clicked subagent sessions.

import { connectHost, HostRequestError } from '@openchamber/sdk';
import { applyHostReady } from '@openchamber/sdk/ui';

type RollupNode = {
  id: string;
  parentId: string | null;
  title: string;
  ownCost: number;
  subtreeCost: number;
  descendantCount: number;
  depth: number;
  archived: boolean;
  updatedAt: number;
};

type RollupResponse = {
  ok: true;
  hasOpenCodeUrl: boolean;
  sessionId: string | null;
  syncError: string | null;
  root: {
    id: string;
    title: string;
    ownCost: number;
    totalCost: number;
    subagentCost: number;
    subagentCount: number;
  } | null;
  items: RollupNode[];
};

const MAX_FRAME_HEIGHT = 440;
const MIN_FRAME_HEIGHT = 48;
const MAX_LIST_HEIGHT = 336;
const FALLBACK_POLL_MS = 10_000;

const ICON_SVG = {
  dollar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.0049 22.0027C6.48204 22.0027 2.00488 17.5256 2.00488 12.0027C2.00488 6.4799 6.48204 2.00275 12.0049 2.00275C17.5277 2.00275 22.0049 6.4799 22.0049 12.0027C22.0049 17.5256 17.5277 22.0027 12.0049 22.0027ZM12.0049 20.0027C16.4232 20.0027 20.0049 16.421 20.0049 12.0027C20.0049 7.58447 16.4232 4.00275 12.0049 4.00275C7.5866 4.00275 4.00488 7.58447 4.00488 12.0027C4.00488 16.421 7.5866 20.0027 12.0049 20.0027ZM8.50488 14.0027H14.0049C14.281 14.0027 14.5049 13.7789 14.5049 13.5027C14.5049 13.2266 14.281 13.0027 14.0049 13.0027H10.0049C8.62417 13.0027 7.50488 11.8835 7.50488 10.5027C7.50488 9.12203 8.62417 8.00275 10.0049 8.00275H11.0049V6.00275H13.0049V8.00275H15.5049V10.0027H10.0049C9.72874 10.0027 9.50488 10.2266 9.50488 10.5027C9.50488 10.7789 9.72874 11.0027 10.0049 11.0027H14.0049C15.3856 11.0027 16.5049 12.122 16.5049 13.5027C16.5049 14.8835 15.3856 16.0027 14.0049 16.0027H13.0049V18.0027H11.0049V16.0027H8.50488V14.0027Z" fill="currentColor"/></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.76282 17H20V5H4V18.3851L5.76282 17ZM6.45455 19L2 22.5V4C2 3.44772 2.44772 3 3 3H21C21.5523 3 22 3.44772 22 4V18C22 18.5523 21.5523 19 21 19H6.45455Z" fill="currentColor"/></svg>',
  robot: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4.05493C17.5 4.55237 21 8.36745 21 13V22H3V13C3 8.36745 6.50005 4.55237 11 4.05493V1H13V4.05493ZM19 20V13C19 9.13401 15.866 6 12 6C8.13401 6 5 9.13401 5 13V20H19ZM12 18C9.23858 18 7 15.7614 7 13C7 10.2386 9.23858 8 12 8C14.7614 8 17 10.2386 17 13C17 15.7614 14.7614 18 12 18ZM12 16C13.6569 16 15 14.6569 15 13C15 11.3431 13.6569 10 12 10C10.3431 10 9 11.3431 9 13C9 14.6569 10.3431 16 12 16ZM12 14C11.4477 14 11 13.5523 11 13C11 12.4477 11.4477 12 12 12C12.5523 12 13 12.4477 13 13C13 13.5523 12.5523 14 12 14Z" fill="currentColor"/></svg>',
  branch: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.10508 15.2101C8.21506 15.6501 9 16.7334 9 18C9 19.6569 7.65685 21 6 21C4.34315 21 3 19.6569 3 18C3 16.6938 3.83481 15.5825 5 15.1707V8.82929C3.83481 8.41746 3 7.30622 3 6C3 4.34315 4.34315 3 6 3C7.65685 3 9 4.34315 9 6C9 7.30622 8.16519 8.41746 7 8.82929V11.9996C7.83566 11.3719 8.87439 11 10 11H14C15.3835 11 16.5482 10.0635 16.8949 8.78991C15.7849 8.34988 15 7.26661 15 6C15 4.34315 16.3431 3 18 3C19.6569 3 21 4.34315 21 6C21 7.3332 20.1303 8.46329 18.9274 8.85392C18.5222 11.2085 16.4703 13 14 13H10C8.61653 13 7.45179 13.9365 7.10508 15.2101ZM6 17C5.44772 17 5 17.4477 5 18C5 18.5523 5.44772 19 6 19C6.55228 19 7 18.5523 7 18C7 17.4477 6.55228 17 6 17ZM6 5C5.44772 5 5 5.44772 5 6C5 6.55228 5.44772 7 6 7C6.55228 7 7 6.55228 7 6C7 5.44772 6.55228 5 6 5ZM18 5C17.4477 5 17 5.44772 17 6C17 6.55228 17.4477 7 18 7C18.5523 7 19 6.55228 19 6C19 5.44772 18.5523 5 18 5Z" fill="currentColor"/></svg>',
};

const STYLE = `
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    height: 100%;
    overflow: hidden;
    background: transparent;
    color: var(--oc-muted, #8e8e93);
    font-family: var(--oc-font, system-ui, sans-serif);
    font-size: 13px;
    line-height: 1.35;
  }
  #root {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }
  .summary {
    flex: 0 0 auto;
    display: flex;
    flex-direction: column;
  }
  .divider {
    flex: 0 0 auto;
    height: 1px;
    margin: 3px 4px;
    background: color-mix(in srgb, var(--oc-border, currentColor) 60%, transparent);
  }
  .list {
    flex: 1 1 auto;
    min-height: 0;
    max-height: ${MAX_LIST_HEIGHT}px;
    overflow-y: auto;
    overflow-x: hidden;
    display: flex;
    flex-direction: column;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 26px;
    width: 100%;
    padding: 0 4px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--oc-muted, inherit);
    font: inherit;
    text-align: start;
  }
  .row-btn {
    cursor: pointer;
    transition: background-color 120ms ease, color 120ms ease;
  }
  .row-btn:hover {
    background: var(--oc-hover, rgba(128, 128, 128, 0.12));
    color: var(--oc-fg, inherit);
  }
  .row-btn:focus-visible {
    outline: none;
    box-shadow: inset 0 0 0 1px var(--oc-focus, var(--oc-primary, currentColor));
  }
  .row.archived .label {
    opacity: 0.72;
  }
  .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 13px;
    height: 13px;
    flex: 0 0 auto;
    color: var(--oc-muted, currentColor);
  }
  .icon svg {
    width: 13px;
    height: 13px;
    display: block;
  }
  .dot {
    width: 6px;
    height: 6px;
    border-radius: 999px;
    flex: 0 0 auto;
    background: var(--oc-primary, currentColor);
  }
  .dot.muted {
    background: var(--oc-muted, currentColor);
    opacity: 0.55;
  }
  .label {
    min-width: 0;
    flex: 1 1 auto;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .row.subagent .label {
    color: var(--oc-fg, inherit);
  }
  .row.subagent.archived .label {
    color: var(--oc-muted, inherit);
  }
  .pill {
    flex: 0 0 auto;
    border-radius: 999px;
    padding: 1px 6px;
    font-size: 11px;
    line-height: 16px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    background: var(--oc-hover, rgba(128, 128, 128, 0.14));
    color: var(--oc-muted, inherit);
  }
  .pill.info {
    background: color-mix(in srgb, var(--oc-info, #3b82f6) 18%, transparent);
    color: var(--oc-info-text, var(--oc-info, inherit));
  }
  .value {
    flex: 0 0 auto;
    font-variant-numeric: tabular-nums;
    color: var(--oc-fg, inherit);
  }
  .value.accent {
    color: var(--oc-primary-text, var(--oc-primary, inherit));
    font-weight: 500;
  }
  .value.muted {
    color: var(--oc-muted, inherit);
  }
  .note {
    margin: 0;
    padding: 4px;
    font-size: 12px;
    line-height: 1.4;
    color: var(--oc-muted, inherit);
  }
  .note.warning {
    margin: 2px 4px;
    padding: 6px 8px;
    border-radius: 6px;
    color: var(--oc-warning-text, var(--oc-warning, inherit));
    background: color-mix(in srgb, var(--oc-warning, #f59e0b) 14%, transparent);
  }
  .note.error {
    margin: 2px 4px;
    padding: 6px 8px;
    border-radius: 6px;
    color: var(--oc-error-text, var(--oc-error, inherit));
    background: color-mix(in srgb, var(--oc-error, #ef4444) 14%, transparent);
  }
`;

const trimZeros = (value: string): string =>
  value.includes('.') ? value.replace(/0+$/, '').replace(/\.$/, '') : value;

const formatCost = (cost: number): string => {
  const safe = Number.isFinite(cost) && cost > 0 ? cost : 0;
  return `$${trimZeros(safe.toFixed(4))}`;
};

const isZh = (locale: string): boolean => locale.toLowerCase().startsWith('zh');

const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const iconEl = (kind: keyof typeof ICON_SVG): HTMLSpanElement => {
  const span = el('span', 'icon');
  span.innerHTML = ICON_SVG[kind];
  return span;
};

const host = connectHost();
const root = document.querySelector<HTMLElement>('#root');
if (!root) throw new Error('Missing #root');

const style = document.createElement('style');
style.textContent = STYLE;
document.head.append(style);

let locale = 'en';
let sessionId: string | null = null;
let statusControlsSupported = false;
let publishedRefreshLabel: string | null = null;
let lastHeight = 0;
let data: RollupResponse | null = null;
let loadError: string | null = null;
let loading = false;
let reloadQueued = false;
let debounceTimer: number | null = null;
let requestEpoch = 0;

const syncControls = (): void => {
  if (!statusControlsSupported) return;
  const label = isZh(locale) ? '刷新' : 'Refresh';
  if (publishedRefreshLabel === label) return;
  publishedRefreshLabel = label;
  void host.setStatusControls([{ kind: 'button', id: 'refresh', label }]).catch(() => undefined);
};

const updateHeight = (summaryEl: HTMLElement | null, listEl: HTMLElement | null, noteEl: HTMLElement | null): void => {
  const summaryH = summaryEl ? summaryEl.offsetHeight : 0;
  const dividerH = listEl && listEl.previousElementSibling?.classList.contains('divider') ? 7 : 0;
  const listH = listEl ? Math.min(MAX_LIST_HEIGHT, listEl.scrollHeight) : 0;
  const noteH = noteEl ? noteEl.offsetHeight : 0;
  const raw = summaryH + dividerH + listH + noteH + 2;
  const next = Math.min(MAX_FRAME_HEIGHT, Math.max(MIN_FRAME_HEIGHT, Math.ceil(raw)));
  if (next === lastHeight) return;
  lastHeight = next;
  void host.setHeight(next).catch(() => undefined);
};

const makeSummaryRow = (options: {
  icon: keyof typeof ICON_SVG;
  label: string;
  value: string;
  valueClass?: string;
  badge?: { text: string; info?: boolean };
  tooltip?: string;
}): HTMLDivElement => {
  const row = el('div', 'row');
  if (options.tooltip) row.title = options.tooltip;
  row.append(iconEl(options.icon));
  const label = el('span', 'label', options.label);
  label.dir = 'auto';
  row.append(label);
  if (options.badge) {
    row.append(el('span', options.badge.info ? 'pill info' : 'pill', options.badge.text));
  }
  const value = el('span', `value${options.valueClass ? ` ${options.valueClass}` : ''}`, options.value);
  value.dir = 'ltr';
  row.append(value);
  return row;
};

const render = (): void => {
  const zh = isZh(locale);
  const previousListScroll = root.querySelector<HTMLElement>('.list')?.scrollTop ?? 0;
  root.replaceChildren();

  let summaryEl: HTMLElement | null = null;
  let listEl: HTMLElement | null = null;
  let noteEl: HTMLElement | null = null;

  if (loadError) {
    noteEl = el('p', 'note error', loadError);
    noteEl.dir = 'auto';
    root.append(noteEl);
    updateHeight(summaryEl, listEl, noteEl);
    return;
  }

  if (!data) {
    noteEl = el('p', 'note', zh ? '正在加载子树开销…' : 'Loading subtree cost…');
    noteEl.dir = 'auto';
    root.append(noteEl);
    updateHeight(summaryEl, listEl, noteEl);
    return;
  }

  if (!data.hasOpenCodeUrl) {
    noteEl = el(
      'p',
      'note warning',
      zh
        ? '未注入 OPENCHAMBER_OPENCODE_URL，请在 Settings → Extensions 中授予 OpenCode 只读权限。'
        : 'OPENCHAMBER_OPENCODE_URL is missing. Grant OpenCode read access in Settings → Extensions.',
    );
    noteEl.dir = 'auto';
    root.append(noteEl);
    updateHeight(summaryEl, listEl, noteEl);
    return;
  }

  if (!sessionId) {
    noteEl = el('p', 'note', zh ? '选择或开始一个会话以查看精确子树开销。' : 'Select or start a session to inspect subtree cost.');
    noteEl.dir = 'auto';
    root.append(noteEl);
    updateHeight(summaryEl, listEl, noteEl);
    return;
  }

  if (!data.root) {
    noteEl = el(
      'p',
      data.syncError ? 'note error' : 'note',
      data.syncError
        ? (zh ? `读取 OpenCode 会话失败：${data.syncError}` : `Failed to query OpenCode sessions: ${data.syncError}`)
        : (zh ? `在 OpenCode 中未找到会话 ${sessionId}。` : `Session ${sessionId} was not found in OpenCode.`),
    );
    noteEl.dir = 'auto';
    root.append(noteEl);
    updateHeight(summaryEl, listEl, noteEl);
    return;
  }

  const info = data.root;
  summaryEl = el('div', 'summary');
  summaryEl.append(
    makeSummaryRow({
      icon: 'dollar',
      label: zh ? '总开销' : 'Total',
      value: formatCost(info.totalCost),
      valueClass: info.totalCost > 0 ? 'accent' : 'muted',
      badge: info.subagentCount > 0
        ? { text: zh ? `${info.subagentCount} 个子会话` : `${info.subagentCount} sub`, info: true }
        : undefined,
      tooltip: zh
        ? '来自 OpenCode /api/session 的精确汇总：当前会话 + 所有后代子会话'
        : 'Authoritative rollup from OpenCode /api/session: current session plus all descendants',
    }),
    makeSummaryRow({
      icon: 'chat',
      label: zh ? '当前会话' : 'Session',
      value: formatCost(info.ownCost),
      valueClass: info.ownCost > 0 ? '' : 'muted',
      tooltip: `${info.title} (${info.id})`,
    }),
    makeSummaryRow({
      icon: 'robot',
      label: zh ? '子智能体汇总' : 'Subagents',
      value: formatCost(info.subagentCost),
      valueClass: info.subagentCost > 0 ? '' : 'muted',
      badge: info.subagentCount > 0 ? { text: String(info.subagentCount) } : undefined,
      tooltip: zh
        ? `全部后代子会话共 ${info.subagentCount} 个（点击下方任意条目可跳转查看）`
        : `${info.subagentCount} total descendant sessions (click any row below to open)`,
    }),
  );
  root.append(summaryEl);

  if (data.items.length > 0) {
    root.append(el('div', 'divider'));
    listEl = el('div', 'list');
    for (const item of data.items) {
      const btn = el('button', `row row-btn subagent${item.archived ? ' archived' : ''}`);
      btn.type = 'button';
      if (item.depth > 0) {
        btn.style.paddingInlineStart = `${4 + Math.min(item.depth, 5) * 14}px`;
      }
      const nestedPart = item.descendantCount > 0
        ? (zh ? ` · 含 ${item.descendantCount} 孙会话 (自身 ${formatCost(item.ownCost)})` : ` · +${item.descendantCount} nested (own ${formatCost(item.ownCost)})`)
        : '';
      const archivedPart = item.archived ? (zh ? ' · 已归档' : ' · archived') : '';
      btn.title = `${item.title} (${item.id})${nestedPart}${archivedPart}`;
      btn.addEventListener('click', () => {
        void host.openSession(item.id).catch((error) => {
          const code = error instanceof HostRequestError ? error.code : '';
          if (code === 'NOT_GRANTED') {
            void host.toast({
              kind: 'error',
              message: zh
                ? '请在 Settings → Extensions 中授予此扩展「sessions」权限以跳转会话。'
                : 'Grant the "sessions" capability in Settings → Extensions to open child sessions.',
            }).catch(() => undefined);
            return;
          }
          if (code === 'NO_SESSION') {
            void host.toast({
              kind: 'info',
              message: zh
                ? `该子会话（${item.id}）当前未加载到 OpenChamber 客户端缓存中，无法直接跳转。`
                : `Child session ${item.id} is not loaded in OpenChamber client memory yet.`,
              copy: { text: item.id },
            }).catch(() => undefined);
            return;
          }
          void host.toast({
            kind: 'error',
            message: zh
              ? `无法打开会话 ${item.id}：${error instanceof Error ? error.message : String(error)}`
              : `Could not open session ${item.id}: ${error instanceof Error ? error.message : String(error)}`,
          }).catch(() => undefined);
        });
      });

      const dot = el('span', item.subtreeCost > 0 ? 'dot' : 'dot muted');
      const label = el('span', 'label', item.title);
      label.dir = 'auto';
      btn.append(dot, iconEl('branch'), label);

      if (item.archived) {
        btn.append(el('span', 'pill', zh ? '归档' : 'archived'));
      }
      if (item.descendantCount > 0) {
        btn.append(el('span', 'pill', `+${item.descendantCount}`));
      }

      const value = el('span', `value${item.subtreeCost > 0 ? '' : ' muted'}`, formatCost(item.subtreeCost));
      value.dir = 'ltr';
      btn.append(value);
      listEl.append(btn);
    }
    root.append(listEl);
    if (previousListScroll > 0) {
      listEl.scrollTop = previousListScroll;
    }
  }

  if (data.syncError) {
    noteEl = el(
      'p',
      'note warning',
      zh ? `后台刷新异常（显示缓存）：${data.syncError}` : `Background sync error (cached): ${data.syncError}`,
    );
    noteEl.dir = 'auto';
    root.append(noteEl);
  }

  updateHeight(summaryEl, listEl, noteEl);
};

const load = async (): Promise<void> => {
  if (loading) {
    reloadQueued = true;
    return;
  }
  loading = true;
  const epoch = ++requestEpoch;
  try {
    const query: Record<string, string> = { locale };
    if (sessionId) query.sessionId = sessionId;
    const res = await host.serviceRequest({ method: 'GET', path: '/rollup', query });
    if (epoch !== requestEpoch) return;
    if (res.status < 200 || res.status >= 300) {
      throw new Error(`HTTP ${res.status}`);
    }
    data = JSON.parse(res.body) as RollupResponse;
    loadError = null;
  } catch (error) {
    if (epoch !== requestEpoch) return;
    const zh = isZh(locale);
    if (error instanceof HostRequestError && error.code === 'NO_SERVICE') {
      loadError = zh
        ? '请在 Settings → Extensions 中允许此扩展的本地服务与 OpenCode 访问权限。'
        : 'Allow the local service and OpenCode permissions in Settings → Extensions.';
    } else if (error instanceof HostRequestError && error.code === 'DISABLED') {
      loadError = zh ? '扩展当前已被停用。' : 'Extension is currently paused.';
    } else {
      loadError = zh
        ? `无法读取本地服务：${error instanceof Error ? error.message : String(error)}`
        : `Failed to reach subtree-cost service: ${error instanceof Error ? error.message : String(error)}`;
    }
  } finally {
    loading = false;
    render();
    if (reloadQueued) {
      reloadQueued = false;
      void load();
    }
  }
};

const scheduleReload = (delayMs = 150): void => {
  if (debounceTimer !== null) window.clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(() => {
    debounceTimer = null;
    void load();
  }, delayMs);
};

const refreshFromOpenCode = async (): Promise<void> => {
  try {
    const query: Record<string, string> = { locale };
    if (sessionId) query.sessionId = sessionId;
    await host.serviceRequest({
      method: 'POST',
      path: '/rollup',
      query,
      body: JSON.stringify({ id: 'refresh' }),
    });
  } catch {
    // Error details will be shown by load().
  }
  await load();
};

host.onReady((context) => {
  applyHostReady(context, document.documentElement);
  locale = context.locale || 'en';
  sessionId = context.session?.id ?? null;
  statusControlsSupported = Boolean(context.features?.statusControls);
  syncControls();
  render();
  void load();
});

host.onSession((session) => {
  const nextId = session?.id ?? null;
  if (nextId === sessionId) return;
  sessionId = nextId;
  requestEpoch += 1;
  data = null;
  loadError = null;
  render();
  void load();
});

host.onSessionLifecycle(() => {
  scheduleReload(150);
});

host.onServiceEvent((event) => {
  if (event.topic === 'tree-updated') {
    scheduleReload(150);
  }
});

host.onStatusControl((event) => {
  if (event.id === 'refresh') {
    void refreshFromOpenCode();
  }
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) scheduleReload(50);
});

window.setInterval(() => {
  if (!document.hidden) void load();
}, FALLBACK_POLL_MS);
