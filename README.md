# ORBIT — File Explorer

> Explore beyond folders.

A macOS file explorer web app. See [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) for the visual design system and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the technical plan and build phases.

## Status: Phase 6 — Polish

What's real:

- The app shell (top bar, sidebar, toolbar, inspector, status bar), styled from the ORBIT design tokens.
- **Live drive detection**: a `chokidar` watcher on `/Volumes` detects any external drive, USB/SSD, network share, or mounted disk image the instant it's connected or disconnected — no polling. Backed by SQLite (`node:sqlite`), pushed to the browser over Server-Sent Events, and reflected in the sidebar's "External Drives" section plus a connection toast.
- **Real directory browsing**: Grid/List/Table views of your actual filesystem, breadcrumb navigation, and an Inspector wired to real `stat()` output (size, permissions, owner, timestamps). File ops — Open, Reveal in Finder, Rename, Move to Trash — all touch the real filesystem, scoped to your home directory and connected external volumes (`lib/fs/security.ts`).
- **The File Constellation**: a React Flow radial graph of the current folder — node size log-scaled from real file size / folder child count, selection synced live with the Inspector, pan/zoom, double-click to navigate.
- **Storage Intelligence**: a real recursive scan (triggered from the sidebar's "Storage" section or the Inspector's "Scan & Analyze Folder" button) with live progress over SSE, written to SQLite, then summarized into a by-kind donut, a largest-folders bar chart, a click-to-drill-down treemap, developer-cache ("reclaimable") detection, and same-size duplicate-file candidates — all ECharts, all from one real scan. Historical charts (growth over time, activity heatmap) are intentionally left as an honest placeholder rather than built on fabricated data, per `docs/DESIGN_SYSTEM.md` §13.
- **Command Palette (⌘K)**: real full-text search (SQLite FTS5) over everything you've scanned, `>` to run a real app command (switch section, go home, scan, reveal), `/` to navigate to a path, and `#` to query a small set of real, SQL-computed **Smart Collections** (large files, recently modified, developer caches, duplicate candidates) — no saved/arbitrary rule builder yet, and `@` (tags) is an honest "not set up yet" placeholder since there's no tagging UI.
- **Timeline**: a real, non-recursive `chokidar` watcher on whichever folder is open, logging genuine create/modify/delete events live over SSE as they happen, plus a "recently modified" panel built from real `modified_at` timestamps already captured by your scans — nothing here is invented history, per the same no-fabrication rule as Storage Intelligence.
- **Polish**: the full motion-token/easing scale from `docs/DESIGN_SYSTEM.md` §14.1/14.2 is wired into `styles/tokens.css` and used for real transitions (button press feedback, toast and Command Palette entrance/exit); an accessibility pass added accessible modal focus management to the Command Palette (focus trap, focus restored on close), keyboard-operable/labeled rows across all three Explorer views, and labeled the toolbar's Back/Forward/Up buttons — `:focus-visible` and `prefers-reduced-motion` were already in place since Phase 1; a full second high-contrast theme and an accessible alternative to the canvas-based File Constellation are not built. Explorer's Grid/List/Table views are now virtualized with `@tanstack/react-virtual`, so a folder with thousands of entries (verified against `node_modules`, 338+ items) only mounts the rows actually on screen. A real, layout-breaking bug — `body` used `min-height:100%` instead of `height:100%`, which doesn't count as a "definite" height for percentage-sizing further down the tree — was shrinking every view to its content size instead of the viewport; fixed in `app/layout.tsx`, which is what was actually behind the Constellation graph (and anything else with little content) rendering tiny in a sea of dead space.
- **Workspaces**: save the folder and view you're currently in as a named, real SQLite-backed workspace, then jump back to it from the sidebar — scoped down from the design doc's full "saved tabs/filters/graph layout/panel widths" profile (none of which exist as persistable state in this app yet) to the common case of returning to a place you work often.
- **Settings**: a real panel (gear icon, top right) — default Explorer view mode and a manual reduce-motion override both persist via `localStorage`; "Clear all scanned data" is a real, confirmed SQLite delete (your actual files are never touched); the "About" section reports the real port you're running on. The sparkle/"AI assistant" button next to it is honestly disabled — ORBIT doesn't call out to a language model — rather than sitting there looking clickable and doing nothing.
- **Drive navigation**: the "Macintosh HD" card and every entry under "External Drives" in the sidebar are now real navigation targets — clicking one browses it in Explorer (internal volume clicks go to your home folder, since `lib/fs/security.ts` only authorizes that and connected external volumes, never the raw boot volume).

What's still placeholder: Smart Collections' rule builder (the four collections are fixed, not user-defined) and tags — see `docs/ARCHITECTURE.md`'s roadmap beyond Phase 6.

## Running it

```bash
npm install
npm run dev
```

Opens on `http://127.0.0.1:3010` (bound to localhost only, per the security notes in `docs/ARCHITECTURE.md` §6; moved off the default port 3000 to avoid colliding with other local dev servers). Plug in a USB drive or external SSD while it's running to see the sidebar and toast update live.

For a production-ish run: `npm run build && npm run start`.

### Packaging

ORBIT ships as a plain Next.js server you run yourself (`npm run dev` / `npm run build && npm run start`) rather than a double-clickable desktop app. A Tauri or Electron wrapper is deliberately deferred — per `docs/ARCHITECTURE.md`'s own Phase 6 scope, it isn't needed for v1, since the app's only real I/O (`node:sqlite`, `chokidar`, raw filesystem access) already requires a Node server process either way, so wrapping it would mainly buy a dock icon and auto-launch, not new capability.

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS v4, `node:sqlite`, `chokidar`, `@xyflow/react`, `echarts`, `@tanstack/react-virtual`. See `docs/ARCHITECTURE.md` §1 for why this differs from the design doc's originally-suggested Vite + Fastify split.
