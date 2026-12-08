// Computes session lineage trees and formats Work Status cost rollup views.

import type { GuestStatusRow, GuestStatusTone, GuestStatusView } from '@openchamber/sdk';

export type SessionRecord = {
  id: string;
  parentID?: string | null;
  title?: string;
  cost?: number;
  metadata?: unknown;
  time?: {
    created?: number;
    updated?: number;
    archived?: number | null;
  };
};

export type NormalizedSession = {
  id: string;
  parentId: string | null;
  hasNativeParentId: boolean;
  title: string;
  cost: number;
  updatedAt: number;
  archived: boolean;
};

export type ChildBreakdown = {
  session: NormalizedSession;
  subtreeCost: number;
  descendantCount: number;
};

export type RollupNode = {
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

export type SubtreeRollup = {
  root: NormalizedSession;
  totalCost: number;
  ownCost: number;
  subagentCost: number;
  subagentCount: number;
  directChildren: ChildBreakdown[];
  allNodes: RollupNode[];
};

export type RollupResponse = {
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

const MAX_ROWS = 16;
const HEADER_ROW_COUNT = 3;
const MAX_LABEL_CHARS = 60;
const MAX_TOOLTIP_CHARS = 200;
const MAX_NOTE_CHARS = 300;
const LINKED_KINDS = new Set(['operator-child', 'workflow-agent']);

const isObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const asFiniteCost = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0;

const asTimestamp = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : 0;

export const clampText = (value: string, max: number): string => {
  const normalized = value.replace(/\s+/g, ' ').trim();
  if (normalized.length <= max) return normalized;
  if (max <= 1) return normalized.slice(0, max);
  return `${normalized.slice(0, max - 1)}…`;
};

const trimZeros = (value: string): string =>
  value.includes('.') ? value.replace(/0+$/, '').replace(/\.$/, '') : value;

export const formatCost = (cost: number): string => {
  const safe = Number.isFinite(cost) && cost > 0 ? cost : 0;
  return `$${trimZeros(safe.toFixed(4))}`;
};

export const extractParentId = (record: Pick<SessionRecord, 'parentID' | 'metadata'>): string | null => {
  if (typeof record.parentID === 'string' && record.parentID.trim().length > 0) {
    return record.parentID.trim();
  }
  if (!isObject(record.metadata) || !isObject(record.metadata.openchamber)) {
    return null;
  }
  const oc = record.metadata.openchamber;
  if (oc.kind === 'workflow-agent' && oc.parentKind === 'run') {
    return null;
  }
  if (typeof oc.kind === 'string' && LINKED_KINDS.has(oc.kind) && typeof oc.parentID === 'string' && oc.parentID.trim().length > 0) {
    return oc.parentID.trim();
  }
  return null;
};

export const normalizeSession = (record: SessionRecord): NormalizedSession | null => {
  if (typeof record.id !== 'string' || record.id.trim().length === 0) {
    return null;
  }
  const id = record.id.trim();
  const title = typeof record.title === 'string' && record.title.trim().length > 0 ? record.title.trim() : id;
  const updatedAt = asTimestamp(record.time?.updated) || asTimestamp(record.time?.created);
  const archived = typeof record.time?.archived === 'number' && Number.isFinite(record.time.archived);
  const hasNativeParentId = typeof record.parentID === 'string' && record.parentID.trim().length > 0;
  return {
    id,
    parentId: extractParentId(record),
    hasNativeParentId,
    title,
    cost: asFiniteCost(record.cost),
    updatedAt,
    archived,
  };
};

export class SessionTreeStore {
  private sessions = new Map<string, NormalizedSession>();
  private childrenByParent = new Map<string, Set<string>>();

  get size(): number {
    return this.sessions.size;
  }

  get(sessionId: string): NormalizedSession | undefined {
    return this.sessions.get(sessionId);
  }

  replaceAll(records: readonly SessionRecord[]): void {
    const nextSessions = new Map<string, NormalizedSession>();
    const nextChildren = new Map<string, Set<string>>();
    for (const record of records) {
      const normalized = normalizeSession(record);
      if (!normalized) continue;
      nextSessions.set(normalized.id, normalized);
      if (normalized.parentId && normalized.parentId !== normalized.id) {
        let kids = nextChildren.get(normalized.parentId);
        if (!kids) {
          kids = new Set<string>();
          nextChildren.set(normalized.parentId, kids);
        }
        kids.add(normalized.id);
      }
    }
    this.sessions = nextSessions;
    this.childrenByParent = nextChildren;
  }

  upsert(record: SessionRecord): void {
    const normalized = normalizeSession(record);
    if (!normalized) return;
    const previous = this.sessions.get(normalized.id);
    if (previous?.parentId && previous.parentId !== normalized.parentId) {
      this.unlinkChild(previous.parentId, normalized.id);
    }
    this.sessions.set(normalized.id, normalized);
    if (normalized.parentId && normalized.parentId !== normalized.id) {
      this.linkChild(normalized.parentId, normalized.id);
    }
  }

  patch(sessionId: string, updater: (current: NormalizedSession) => NormalizedSession): boolean {
    const current = this.sessions.get(sessionId);
    if (!current) return false;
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

  remove(sessionId: string): void {
    const existing = this.sessions.get(sessionId);
    if (!existing) return;
    if (existing.parentId) {
      this.unlinkChild(existing.parentId, sessionId);
    }
    this.sessions.delete(sessionId);
  }

  rollup(sessionId: string): SubtreeRollup | null {
    const root = this.sessions.get(sessionId);
    if (!root) return null;

    const visited = new Set<string>([sessionId]);
    const statsById = new Map<string, { subtreeCost: number; descendantCount: number }>();
    const directChildren: ChildBreakdown[] = [];
    let subagentCost = 0;
    let subagentCount = 0;

    const collectStats = (nodeId: string): { subtreeCost: number; totalCount: number } => {
      if (visited.has(nodeId)) return { subtreeCost: 0, totalCount: 0 };
      visited.add(nodeId);
      const node = this.sessions.get(nodeId);
      if (!node) return { subtreeCost: 0, totalCount: 0 };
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

    const compareIds = (leftId: string, rightId: string): number => {
      const leftStats = statsById.get(leftId);
      const rightStats = statsById.get(rightId);
      const leftCost = leftStats?.subtreeCost ?? 0;
      const rightCost = rightStats?.subtreeCost ?? 0;
      if (rightCost !== leftCost) return rightCost - leftCost;
      const leftSession = this.sessions.get(leftId);
      const rightSession = this.sessions.get(rightId);
      const leftUpdated = leftSession?.updatedAt ?? 0;
      const rightUpdated = rightSession?.updatedAt ?? 0;
      if (rightUpdated !== leftUpdated) return rightUpdated - leftUpdated;
      return leftId.localeCompare(rightId);
    };

    const directIds = Array.from(this.childrenByParent.get(sessionId) ?? []);
    for (const childId of directIds) {
      const child = this.sessions.get(childId);
      if (!child || visited.has(childId)) continue;
      const stats = collectStats(childId);
      directChildren.push({
        session: child,
        subtreeCost: stats.subtreeCost,
        descendantCount: stats.totalCount - 1,
      });
      subagentCost += stats.subtreeCost;
      subagentCount += stats.totalCount;
    }

    directChildren.sort((left, right) => compareIds(left.session.id, right.session.id));

    const allNodes: RollupNode[] = [];
    const emitted = new Set<string>([sessionId]);
    const emitSubtree = (parentId: string, depth: number): void => {
      const childIds = Array.from(this.childrenByParent.get(parentId) ?? [])
        .filter((id) => !emitted.has(id) && this.sessions.has(id))
        .sort(compareIds);
      for (const childId of childIds) {
        emitted.add(childId);
        const node = this.sessions.get(childId);
        const stats = statsById.get(childId);
        if (!node || !stats) continue;
        allNodes.push({
          id: node.id,
          parentId: node.parentId,
          title: node.title,
          ownCost: node.cost,
          subtreeCost: stats.subtreeCost,
          descendantCount: stats.descendantCount,
          depth,
          archived: node.archived,
          updatedAt: node.updatedAt,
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
      allNodes,
    };
  }

  private linkChild(parentId: string, childId: string): void {
    let kids = this.childrenByParent.get(parentId);
    if (!kids) {
      kids = new Set<string>();
      this.childrenByParent.set(parentId, kids);
    }
    kids.add(childId);
  }

  private unlinkChild(parentId: string, childId: string): void {
    const kids = this.childrenByParent.get(parentId);
    if (!kids) return;
    kids.delete(childId);
    if (kids.size === 0) this.childrenByParent.delete(parentId);
  }
}

export type StatusFormatInput = {
  sessionId: string | null;
  locale: string;
  rollup: SubtreeRollup | null;
  syncError: string | null;
  hasOpenCodeUrl: boolean;
};

export const buildRollupResponse = ({
  sessionId,
  rollup,
  syncError,
  hasOpenCodeUrl,
}: Omit<StatusFormatInput, 'locale'>): RollupResponse => ({
  ok: true,
  hasOpenCodeUrl,
  sessionId,
  syncError,
  root: rollup
    ? {
      id: rollup.root.id,
      title: rollup.root.title,
      ownCost: rollup.ownCost,
      totalCost: rollup.totalCost,
      subagentCost: rollup.subagentCost,
      subagentCount: rollup.subagentCount,
    }
    : null,
  items: rollup ? rollup.allNodes : [],
});

const isZh = (locale: string): boolean => locale.toLowerCase().startsWith('zh');

export const buildStatusView = ({
  sessionId,
  locale,
  rollup,
  syncError,
  hasOpenCodeUrl,
}: StatusFormatInput): GuestStatusView => {
  const zh = isZh(locale);
  const controls: GuestStatusView['controls'] = [
    { kind: 'button', id: 'refresh', label: zh ? '刷新' : 'Refresh' },
  ];

  if (!hasOpenCodeUrl) {
    return {
      rows: [
        {
          kind: 'note',
          id: 'missing-opencode',
          tone: 'warning',
          text: clampText(
            zh
              ? '未注入 OPENCHAMBER_OPENCODE_URL，请在 Settings -> Extensions 中授予 OpenCode 读取权限。'
              : 'OPENCHAMBER_OPENCODE_URL is missing. Grant OpenCode read access in Settings -> Extensions.',
            MAX_NOTE_CHARS,
          ),
        },
      ],
      controls,
    };
  }

  if (!sessionId) {
    return {
      rows: [
        {
          kind: 'note',
          id: 'no-session',
          tone: 'muted',
          text: clampText(
            zh ? '选择或开始一个会话以查看精确子树开销。' : 'Select or start a session to inspect subtree cost.',
            MAX_NOTE_CHARS,
          ),
        },
      ],
      controls,
    };
  }

  if (!rollup) {
    return {
      rows: [
        {
          kind: 'note',
          id: syncError ? 'sync-error' : 'not-found',
          tone: syncError ? 'error' : 'muted',
          text: clampText(
            syncError
              ? (zh ? `读取 OpenCode 会话失败：${syncError}` : `Failed to query OpenCode sessions: ${syncError}`)
              : (zh ? `在 OpenCode 中未找到会话 ${sessionId}。` : `Session ${sessionId} was not found in OpenCode.`),
            MAX_NOTE_CHARS,
          ),
        },
      ],
      controls,
    };
  }

  const totalTone: GuestStatusTone = rollup.totalCost > 0 ? 'accent' : 'muted';
  const rows: GuestStatusRow[] = [
    {
      kind: 'line',
      id: 'total',
      icon: 'money-dollar-circle',
      label: zh ? '总开销' : 'Total',
      value: formatCost(rollup.totalCost),
      valueTone: totalTone,
      ...(rollup.subagentCount > 0
        ? { badge: { label: zh ? `${rollup.subagentCount} 个子会话` : `${rollup.subagentCount} sub`, tone: 'info' } }
        : {}),
      tooltip: clampText(
        zh
          ? '来自 OpenCode /api/session 的精确汇总：当前会话 + 所有子智能体 / operator-child / workflow-agent。'
          : 'Authoritative rollup from OpenCode /api/session: current session plus all descendant subagents.',
        MAX_TOOLTIP_CHARS,
      ),
    },
    {
      kind: 'line',
      id: 'own',
      icon: 'chat-4',
      label: zh ? '当前会话' : 'Session',
      value: formatCost(rollup.ownCost),
      valueTone: rollup.ownCost > 0 ? 'default' : 'muted',
      tooltip: clampText(`${rollup.root.title} (${rollup.root.id})`, MAX_TOOLTIP_CHARS),
    },
    {
      kind: 'line',
      id: 'subagents',
      icon: 'robot',
      label: zh ? '子智能体汇总' : 'Subagents',
      value: formatCost(rollup.subagentCost),
      valueTone: rollup.subagentCost > 0 ? 'default' : 'muted',
      ...(rollup.subagentCount > 0
        ? { badge: { label: String(rollup.directChildren.length), tone: 'muted' } }
        : {}),
      tooltip: clampText(
        zh
          ? `直属子会话 ${rollup.directChildren.length} 个，后代子会话共 ${rollup.subagentCount} 个。`
          : `${rollup.directChildren.length} direct children, ${rollup.subagentCount} total descendants.`,
        MAX_TOOLTIP_CHARS,
      ),
    },
  ];

  const hasSyncWarning = Boolean(syncError);
  const reserveOverflowOrWarning = hasSyncWarning ? 1 : 0;
  const maxDirectRows = MAX_ROWS - HEADER_ROW_COUNT - reserveOverflowOrWarning;
  const needsOverflowNote = rollup.directChildren.length > maxDirectRows;
  const visibleCount = needsOverflowNote ? maxDirectRows - 1 : rollup.directChildren.length;

  for (let index = 0; index < visibleCount; index += 1) {
    const item = rollup.directChildren[index];
    if (!item) continue;
    const label = clampText(item.session.title, MAX_LABEL_CHARS) || item.session.id.slice(0, MAX_LABEL_CHARS);
    const archivedTag = item.session.archived ? (zh ? ' · 已归档' : ' · archived') : '';
    const descTag = item.descendantCount > 0
      ? (zh ? ` · 含 ${item.descendantCount} 孙会话` : ` · +${item.descendantCount} nested`)
      : '';
    rows.push({
      kind: 'line',
      id: `child-${index}`,
      icon: 'git-branch',
      dot: item.subtreeCost > 0 ? 'accent' : 'muted',
      label,
      ...(item.descendantCount > 0
        ? { badge: { label: `+${item.descendantCount}`, tone: 'muted' } }
        : {}),
      value: formatCost(item.subtreeCost),
      valueTone: item.subtreeCost > 0 ? 'default' : 'muted',
      tooltip: clampText(
        `${item.session.title} (${item.session.id}) · own ${formatCost(item.session.cost)}${descTag}${archivedTag}`,
        MAX_TOOLTIP_CHARS,
      ),
    });
  }

  if (needsOverflowNote) {
    const hidden = rollup.directChildren.slice(visibleCount);
    const hiddenCost = hidden.reduce((sum, entry) => sum + entry.subtreeCost, 0);
    rows.push({
      kind: 'note',
      id: 'more-children',
      tone: 'muted',
      text: clampText(
        zh
          ? `其余 ${hidden.length} 个子会话合计 ${formatCost(hiddenCost)}`
          : `+${hidden.length} more direct children totaling ${formatCost(hiddenCost)}`,
        MAX_NOTE_CHARS,
      ),
    });
  }

  if (hasSyncWarning && rows.length < MAX_ROWS) {
    rows.push({
      kind: 'note',
      id: 'sync-warning',
      tone: 'warning',
      text: clampText(
        zh ? `后台刷新异常（显示缓存）：${syncError}` : `Background sync error (cached): ${syncError}`,
        MAX_NOTE_CHARS,
      ),
    });
  }

  return { rows, controls };
};
