import assert from 'node:assert/strict';
import test from 'node:test';

import { guestStatusViewSchema } from '@openchamber/sdk/schemas';

import { OpenCodeSessionSync } from '../src/opencode-client.ts';
import { SessionTreeStore, buildRollupResponse, buildStatusView, extractParentId, formatCost } from '../src/tree.ts';

test('extractParentId resolves native parentID, operator-child, and workflow-agent while ignoring run-parented agents', () => {
  assert.equal(extractParentId({ parentID: 'ses_native', metadata: { openchamber: { kind: 'operator-child', parentID: 'ses_other' } } }), 'ses_native');
  assert.equal(extractParentId({ metadata: { openchamber: { kind: 'operator-child', parentID: 'ses_lead' } } }), 'ses_lead');
  assert.equal(extractParentId({ metadata: { openchamber: { kind: 'workflow-agent', parentID: 'ses_lead' } } }), 'ses_lead');
  assert.equal(extractParentId({ metadata: { openchamber: { kind: 'workflow-agent', parentKind: 'run', parentID: 'run_123' } } }), null);
  assert.equal(extractParentId({ metadata: { openchamber: { parentID: 'ses_lead' } } }), null);
});

test('SessionTreeStore sums lead plus 24 operator-child sessions and nested descendants accurately', () => {
  const store = new SessionTreeStore();
  const children = Array.from({ length: 24 }, (_, idx) => ({
    id: `ses_child_${idx}`,
    title: `Subagent ${idx} with a very long descriptive title that definitely exceeds sixty characters in length`,
    cost: idx === 0 ? 10.4244 : 107 / 23,
    metadata: { openchamber: { kind: 'operator-child', parentID: 'ses_lead' } },
    time: { created: 1000 + idx, updated: 2000 + idx },
  }));
  store.replaceAll([
    { id: 'ses_lead', title: 'Lead Session', cost: 19.8959, time: { created: 500, updated: 3000 } },
    ...children,
    { id: 'ses_grandchild', parentID: 'ses_child_0', title: 'Grandchild', cost: 1.5 },
  ]);

  const rollup = store.rollup('ses_lead');
  assert.ok(rollup);
  assert.equal(rollup.subagentCount, 25);
  assert.equal(rollup.directChildren.length, 24);
  assert.ok(Math.abs(rollup.ownCost - 19.8959) < 1e-9);
  assert.ok(Math.abs(rollup.subagentCost - 118.9244) < 1e-6);
  assert.ok(Math.abs(rollup.totalCost - 138.8203) < 1e-6);
  assert.equal(rollup.directChildren[0].session.id, 'ses_child_0');
  assert.equal(rollup.directChildren[0].descendantCount, 1);

  const viewZh = buildStatusView({
    sessionId: 'ses_lead',
    locale: 'zh-CN',
    rollup,
    syncError: null,
    hasOpenCodeUrl: true,
  });
  const parsedZh = guestStatusViewSchema.safeParse(viewZh);
  assert.equal(parsedZh.success, true, parsedZh.success ? '' : JSON.stringify(parsedZh.error.issues));
  assert.ok(viewZh.rows.length <= 16);
  assert.equal(viewZh.rows[0].kind, 'line');
  assert.equal(viewZh.rows[0].value, formatCost(rollup.totalCost));
  assert.equal(viewZh.rows.at(-1)?.kind, 'note');

  const viewEn = buildStatusView({
    sessionId: null,
    locale: 'en-US',
    rollup: null,
    syncError: null,
    hasOpenCodeUrl: true,
  });
  assert.equal(guestStatusViewSchema.safeParse(viewEn).success, true);

  const rollupResponse = buildRollupResponse({
    sessionId: 'ses_lead',
    rollup,
    syncError: null,
    hasOpenCodeUrl: true,
  });
  assert.equal(rollupResponse.items.length, 25);
  assert.equal(rollupResponse.items[0].id, 'ses_child_0');
  assert.equal(rollupResponse.items[0].depth, 0);
  assert.equal(rollupResponse.items[1].id, 'ses_grandchild');
  assert.equal(rollupResponse.items[1].depth, 1);
});

test('SessionTreeStore handles cycles safely without infinite recursion', () => {
  const store = new SessionTreeStore();
  store.replaceAll([
    { id: 'ses_a', parentID: 'ses_b', cost: 1 },
    { id: 'ses_b', parentID: 'ses_a', cost: 2 },
  ]);
  const rollup = store.rollup('ses_a');
  assert.ok(rollup);
  assert.equal(rollup.totalCost, 3);
  assert.equal(rollup.subagentCount, 1);
});

test('OpenCodeSessionSync applies metadata takeover and usage updates', () => {
  const sync = new OpenCodeSessionSync({ baseUrl: 'http://127.0.0.1:1', token: 't' });
  sync.store.replaceAll([
    { id: 'ses_lead', cost: 1.0 },
    { id: 'ses_op', cost: 2.5, metadata: { openchamber: { kind: 'operator-child', parentID: 'ses_lead' } } },
  ]);
  assert.equal(sync.store.rollup('ses_lead')?.totalCost, 3.5);

  sync.applyWireEvent({ type: 'session.usage.updated', created: 10, data: { sessionID: 'ses_op', cost: 4.0 } }, { fetchMissing: false });
  assert.equal(sync.store.rollup('ses_lead')?.totalCost, 5.0);

  sync.applyWireEvent({ type: 'session.metadata.updated', created: 20, data: { sessionID: 'ses_op', metadata: { openchamber: {} } } }, { fetchMissing: false });
  assert.equal(sync.store.rollup('ses_lead')?.totalCost, 1.0);
  assert.equal(sync.store.rollup('ses_lead')?.subagentCount, 0);
});
