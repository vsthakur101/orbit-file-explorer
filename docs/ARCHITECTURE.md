# ORBIT — Architecture & Implementation Plan

> Companion to [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md). That doc is the visual/UX source of truth; this doc is the engineering plan for building it as the Next.js + SQLite local web app originally requested.

---

## 1. Tech stack decision

DESIGN_SYSTEM.md §20 recommends **Vite + React Router frontend + a separate Fastify/Node backend service + WebSocket**. The original request was **Next.js**. This plan keeps **Next.js**, because it can satisfy every capability the doc asks for without a second process:

| Need (from the doc) | Next.js answer |
|---|---|
| UI framework | Next.js App Router (React, TypeScript) |
| Local filesystem API | Next.js **Route Handlers** (`app/api/**/route.ts`) — these run in the same long-lived Node process, so `fs`, `chokidar`, and `better-sqlite3` all work directly, no separate server |
| Live updates (drive mounted, file changed, scan progress) | **Server-Sent Events** (one `GET /api/events` Route Handler returning a `ReadableStream`) instead of WebSocket/Fastify — one-directional push is all this app needs, and SSE needs no custom server, unlike raw WebSocket in Next.js |
| SQLite + FTS5 | `better-sqlite3` (synchronous, fastest option for a single-user local Node process) |
| File watching | `chokidar`, run inside a Route Handler's module scope (singleton watcher, survives across requests in dev/`next start`) |

Everything else from §20 (Tailwind, shadcn/ui, Radix, Zustand, TanStack Query/Table/Virtual, React Flow, D3, ECharts, Lucide React, Vitest/Playwright) carries over unchanged — those are UI-layer choices independent of Next.js vs. Vite.

**If you'd rather follow the doc's exact split (Vite + Fastify + WebSocket) instead, say so and I'll redo this section** — nothing below depends on this choice except the `app/api/*` route handler layer, which would become Fastify routes instead.

---

## 2. Drive detection (the feature you called out first)

On macOS, every mounted volume — internal, external USB/SSD, network share, or mounted disk image — appears as a subdirectory of **`/Volumes`**. This is the entire mechanism, no polling needed:

```ts
// lib/watcher/volumes.ts
import chokidar from 'chokidar';
import { emitEvent } from './bus';

const watcher = chokidar.watch('/Volumes', { depth: 0, ignoreInitial: false });

watcher.on('addDir', async (path) => {
  if (path === '/Volumes') return;
  const info = await getVolumeInfo(path); // fs.statfs + `diskutil info` for name/type/capacity
  db.insertVolume(info);
  emitEvent({ type: 'volume-mounted', volume: info });
});

watcher.on('unlinkDir', (path) => {
  db.markVolumeDisconnected(path);
  emitEvent({ type: 'volume-unmounted', path });
});
```

The `/api/events` SSE route subscribes to `emitEvent` and streams it to the browser. The sidebar's "External Drives" section and the "Drive connected" toast (both already in the approved mockup) are driven by this stream — no manual refresh, no polling interval.

`getVolumeInfo` uses Node's `fs.statfs` (capacity) plus `child_process.execFile('diskutil', ['info', '-plist', path])` (filesystem type, removable vs. internal, device identifier) to fill in the Devices sidebar and the Storage dashboard.

---

## 3. SQLite schema (first cut)

```sql
CREATE TABLE volumes (
  id INTEGER PRIMARY KEY,
  mount_path TEXT UNIQUE NOT NULL,
  name TEXT, kind TEXT,               -- 'internal' | 'external' | 'network' | 'disk-image'
  total_bytes INTEGER, free_bytes INTEGER,
  connected_at TEXT, disconnected_at TEXT
);

CREATE TABLE files (
  id INTEGER PRIMARY KEY,
  path TEXT UNIQUE NOT NULL,
  parent_path TEXT, name TEXT, extension TEXT,
  is_dir INTEGER NOT NULL,
  size_bytes INTEGER, allocated_bytes INTEGER,   -- allocated: accounts for APFS clones
  created_at TEXT, modified_at TEXT, accessed_at TEXT,
  volume_id INTEGER REFERENCES volumes(id)
);
CREATE INDEX idx_files_parent ON files(parent_path);

CREATE VIRTUAL TABLE files_fts USING fts5(name, path, content='files', content_rowid='id');

CREATE TABLE tags (id INTEGER PRIMARY KEY, label TEXT UNIQUE, color TEXT);
CREATE TABLE file_tags (file_id INTEGER REFERENCES files(id), tag_id INTEGER REFERENCES tags(id));

CREATE TABLE collections (id INTEGER PRIMARY KEY, name TEXT, rule_json TEXT); -- Smart Collections

CREATE TABLE activity_events (
  id INTEGER PRIMARY KEY, file_id INTEGER REFERENCES files(id),
  type TEXT, occurred_at TEXT                     -- feeds Timeline + the Activity sparkline
);

CREATE TABLE scan_runs (
  id INTEGER PRIMARY KEY, root_path TEXT,
  started_at TEXT, finished_at TEXT, files_scanned INTEGER, status TEXT
);
```

Folder sizes (`size_bytes` on a directory row) are computed bottom-up during a scan, not on every read — see §5.

---

## 4. Route handlers (the "local filesystem API")

| Route | Purpose |
|---|---|
| `GET /api/fs/list?path=` | Directory contents (lazy, one level — powers Explorer/Grid/List/Table) |
| `GET /api/fs/stat?path=` | Single file/folder detail (powers the Inspector panel) |
| `POST /api/fs/op` | File ops: rename, move, copy, trash (body names the op; server validates & canonicalizes `path` against an authorized-roots allowlist before touching disk) |
| `GET /api/volumes` | Current mounted volumes (initial load; SSE covers changes after) |
| `GET /api/events` | SSE stream: volume mounted/unmounted, fs changes, scan progress |
| `POST /api/scan` / `GET /api/scan/:id` | Kick off and poll a background storage scan (§5) |
| `GET /api/search?q=` | FTS5-backed search, powers ⌘K |
| `GET/POST /api/tags`, `/api/collections` | Tags & Smart Collections CRUD |

Every handler re-validates that the requested `path` resolves (after `fs.realpath`, following symlinks) inside a root the user explicitly authorized in onboarding — this is the path-traversal defense from DESIGN_SYSTEM.md §24.

---

## 5. Storage scanning

Start simple: a recursive `fs.promises.readdir`/`stat` walk, post-order so a folder's size is the sum of children already computed, writing to SQLite in batches of ~500 rows (`better-sqlite3` transactions). Stream progress over the same SSE channel as `scan-progress` events so the "Scan & Analyze Folder" button in the Inspector can show real progress instead of being inert.

Move the walk into a `worker_thread` only once a real scan proves slow enough to block other requests — not before (avoid premature complexity).

---

## 6. Security (local-first, adapted from DESIGN_SYSTEM.md §24)

- Run the server bound to `127.0.0.1` only (`next start -H 127.0.0.1`), never `0.0.0.0`.
- No auth layer needed for a single-user local tool, but every mutating route still re-validates the path allowlist (defense against a malicious page in another browser tab hitting `localhost`).
- Canonicalize every path (`fs.realpath`) before any operation — blocks `..` traversal and symlink escapes out of authorized roots.
- Deletions go through `trash` (an npm package wrapping `NSFileManager`'s trash API), never `fs.unlink`, unless the user explicitly picks "Delete Permanently" with a confirmation.
- Full Disk Access: some folders (Mail, Photos library, Time Machine) need it. The app can't grant this to itself — onboarding should detect an `EPERM` and point the user to System Settings, not silently fail.
- File contents are never read for preview past a size cap (e.g. 5 MB) without explicit user action.

---

## 7. Project structure

```
orbit-file-explorer/
├── app/
│   ├── (shell)/page.tsx            # app shell, matches the approved mockup
│   ├── api/
│   │   ├── fs/{list,stat,op}/route.ts
│   │   ├── volumes/route.ts
│   │   ├── events/route.ts         # SSE
│   │   ├── scan/route.ts
│   │   ├── search/route.ts
│   │   └── tags/, collections/
│   └── globals.css
├── components/{ui,layout,charts,graph}/
├── features/{explorer,constellation,storage,timeline,search,collections,preview,operations,settings}/
├── lib/
│   ├── db/            # better-sqlite3 client + migrations (schema in §3)
│   ├── fs/            # filesystem service, path validation (§6)
│   ├── watcher/        # chokidar: volumes.ts (§2), active-folder watcher
│   └── scanner/        # §5
├── stores/             # Zustand (view state, selection, workspace)
├── styles/             # tokens.css ported from DESIGN_SYSTEM.md §19, themes.css, typography.css
├── types/
└── docs/
    ├── DESIGN_SYSTEM.md   (already here)
    └── ARCHITECTURE.md    (this file)
```

---

## 8. Build phases

**Phase 1 — Foundation** (recommended starting point)
Scaffold Next.js + TypeScript + Tailwind + shadcn/ui. Port design tokens from DESIGN_SYSTEM.md §19 into `styles/tokens.css`. Build the static app shell (top bar, sidebar, inspector) from the approved mockup. Wire SQLite + migrations. Implement the `/Volumes` watcher + SSE end-to-end — this alone proves the headline feature ("plug in a drive, see it appear") before anything else is built.

**Phase 2 — Core Explorer**
Real `GET /api/fs/list` + `/api/fs/stat`, Grid/List/Table views bound to real data, breadcrumb navigation, file ops (open, rename, move to Trash, Reveal in Finder via `open -R`), Inspector wired to real `stat()` output.

**Phase 3 — Constellation**
React Flow graph, node size from `size_bytes` (log-scaled per the doc's §12.3), D3 radial/force layout, selection synced with the table — the piece that makes it "not look like a Finder clone."

**Phase 4 — Storage Intelligence**
Full recursive scanner with live progress, ECharts donut/sunburst/treemap, Storage X-Ray (cache/`node_modules`/duplicate heuristics).

**Phase 5 — Search, Collections, Timeline**
FTS5 ⌘K search, Smart Collections (rule_json → query builder), Timeline from `activity_events`.

**Phase 6 — Polish**
Animations per the doc's §14 motion tokens, accessibility pass (§18), virtualize large folders with TanStack Virtual, decide on packaging (plain `next start` the user runs themselves, vs. wrapping in Tauri/Electron later for a double-clickable app — not needed for v1).

---

## 9. Suggested next step

Scaffold the Next.js project and build **Phase 1** as one vertical slice: static shell from the mockup + working drive-detection (real `/Volumes` watcher → real SSE → real sidebar/toast), with everything else still placeholder data. That proves the hardest/most novel part of the brief first.
