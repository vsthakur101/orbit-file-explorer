# ORBIT — File Explorer

> Explore beyond folders.

A macOS file explorer web app. See [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) for the visual design system and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the technical plan and build phases.

## Status: Phase 4 — Storage Intelligence

What's real:

- The app shell (top bar, sidebar, toolbar, inspector, status bar), styled from the ORBIT design tokens.
- **Live drive detection**: a `chokidar` watcher on `/Volumes` detects any external drive, USB/SSD, network share, or mounted disk image the instant it's connected or disconnected — no polling. Backed by SQLite (`node:sqlite`), pushed to the browser over Server-Sent Events, and reflected in the sidebar's "External Drives" section plus a connection toast.
- **Real directory browsing**: Grid/List/Table views of your actual filesystem, breadcrumb navigation, and an Inspector wired to real `stat()` output (size, permissions, owner, timestamps). File ops — Open, Reveal in Finder, Rename, Move to Trash — all touch the real filesystem, scoped to your home directory and connected external volumes (`lib/fs/security.ts`).
- **The File Constellation**: a React Flow radial graph of the current folder — node size log-scaled from real file size / folder child count, selection synced live with the Inspector, pan/zoom, double-click to navigate.
- **Storage Intelligence**: a real recursive scan (triggered from the sidebar's "Storage" section or the Inspector's "Scan & Analyze Folder" button) with live progress over SSE, written to SQLite, then summarized into a by-kind donut, a largest-folders bar chart, a click-to-drill-down treemap, developer-cache ("reclaimable") detection, and same-size duplicate-file candidates — all ECharts, all from one real scan. Historical charts (growth over time, activity heatmap) are intentionally left as an honest placeholder rather than built on fabricated data, per `docs/DESIGN_SYSTEM.md` §13.

What's still placeholder: Timeline and search — these land in Phase 5 (see `docs/ARCHITECTURE.md`).

## Running it

```bash
npm install
npm run dev
```

Opens on `http://127.0.0.1:3010` (bound to localhost only, per the security notes in `docs/ARCHITECTURE.md` §6; moved off the default port 3000 to avoid colliding with other local dev servers). Plug in a USB drive or external SSD while it's running to see the sidebar and toast update live.

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS v4, `node:sqlite`, `chokidar`, `@xyflow/react`, `echarts`. See `docs/ARCHITECTURE.md` §1 for why this differs from the design doc's originally-suggested Vite + Fastify split.
