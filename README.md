# ORBIT — File Explorer

> Explore beyond folders.

A macOS file explorer web app. See [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) for the visual design system and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the technical plan and build phases.

## Status: Phase 1 — Foundation

What's real in this slice:

- The app shell (top bar, sidebar, toolbar, inspector, status bar), styled from the ORBIT design tokens.
- **Live drive detection**: a `chokidar` watcher on `/Volumes` detects any external drive, USB/SSD, network share, or mounted disk image the instant it's connected or disconnected — no polling. Backed by SQLite (`node:sqlite`), pushed to the browser over Server-Sent Events, and reflected in the sidebar's "External Drives" section plus a connection toast.

What's still placeholder: the file table, Grid/List views, the File Constellation graph, and the Inspector's folder details — these land in Phases 2–3 (see `docs/ARCHITECTURE.md`).

## Running it

```bash
npm install
npm run dev
```

Opens on `http://127.0.0.1:3000` (bound to localhost only, per the security notes in `docs/ARCHITECTURE.md` §6). Plug in a USB drive or external SSD while it's running to see the sidebar and toast update live.

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS v4, `node:sqlite`, `chokidar`. See `docs/ARCHITECTURE.md` §1 for why this differs from the design doc's originally-suggested Vite + Fastify split.
