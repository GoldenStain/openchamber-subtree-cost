# openchamber-subtree-cost

An [OpenChamber](https://openchamber.dev) extension that adds an authoritative, scrollable **Subtree Cost** section to the chat **Work Status** panel.

## Why

OpenChamber's built-in session cost rollup only sums child sessions currently loaded in client memory under `api.session-roots-only.v1`, which can undercount sessions with many `operator-child` or unloaded subagent sessions (see [openchamber#8360](https://github.com/openchamber/openchamber/issues/8360)).

This extension runs a read-only local service (`provides: ["opencode"]`) that queries OpenCode's `GET /api/session` and `GET /api/event` directly over OpenChamber's loopback proxy to compute the exact cost of:

- the current session (`ownCost`),
- all descendant subagents (`parentID`),
- `operator-child` and `workflow-agent` sessions linked via `metadata.openchamber.parentID`.

In **Work Status**, the 3 summary rows (**Total**, **Session**, **Subagents**) stay pinned at the top, and all descendant subagent sessions appear in a scrollable list below with nesting indentation, archived/nested badges, a header **Refresh** button, and click-to-open navigation (`host.openSession`).

## Install

- **One-click desktop install:** `openchamber://extensions/install?url=https%3A%2F%2Fgithub.com%2FGoldenStain%2Fopenchamber-subtree-cost`
- **From OpenChamber UI:** Open **Settings → Extensions**, choose **Install from Git URL**, and paste:
  ```text
  https://github.com/GoldenStain/openchamber-subtree-cost
  ```
- Approve the requested `service`, `opencode` (read-only OpenCode session access), and `sessions` (click-to-open child sessions) permissions.

## Development

```bash
npm install
npm run build
npm run check
npm test
```

Pre-built `service/main.js` and `status/main.js` are committed so OpenChamber can install directly from Git without running a build step.
