CREATE TABLE IF NOT EXISTS volumes (
  id INTEGER PRIMARY KEY,
  mount_path TEXT UNIQUE NOT NULL,
  name TEXT,
  kind TEXT, -- 'internal' | 'external' | 'network' | 'disk-image' | 'unknown'
  total_bytes INTEGER,
  free_bytes INTEGER,
  connected_at TEXT,
  disconnected_at TEXT
);

CREATE TABLE IF NOT EXISTS files (
  id INTEGER PRIMARY KEY,
  path TEXT UNIQUE NOT NULL,
  parent_path TEXT,
  name TEXT,
  extension TEXT,
  is_dir INTEGER NOT NULL,
  size_bytes INTEGER,
  allocated_bytes INTEGER,
  created_at TEXT,
  modified_at TEXT,
  accessed_at TEXT,
  volume_id INTEGER REFERENCES volumes(id)
);
-- `kind` and `scan_root` were added after the CREATE TABLE above first
-- shipped; lib/db/client.ts adds them to any pre-existing files table at
-- startup (plain ALTER TABLE ADD COLUMN has no IF NOT EXISTS clause in
-- SQLite, so that guard lives in JS instead of here).

CREATE INDEX IF NOT EXISTS idx_files_parent ON files(parent_path);
-- idx_files_scan_root is created in lib/db/client.ts's migrate(), after the
-- scan_root column itself is added — this file runs before that migration.

CREATE VIRTUAL TABLE IF NOT EXISTS files_fts USING fts5(
  name, path, content='files', content_rowid='id'
);

-- files_fts is an external-content FTS5 table, so it only tracks `files`
-- when kept in sync by triggers (SQLite doesn't do this automatically).
-- INSERT ... ON CONFLICT DO UPDATE fires the update trigger, not insert, for
-- a row that already existed — both are needed for the scanner's upserts.
CREATE TRIGGER IF NOT EXISTS files_fts_ai AFTER INSERT ON files BEGIN
  INSERT INTO files_fts(rowid, name, path) VALUES (new.id, new.name, new.path);
END;
CREATE TRIGGER IF NOT EXISTS files_fts_ad AFTER DELETE ON files BEGIN
  INSERT INTO files_fts(files_fts, rowid, name, path) VALUES ('delete', old.id, old.name, old.path);
END;
CREATE TRIGGER IF NOT EXISTS files_fts_au AFTER UPDATE ON files BEGIN
  INSERT INTO files_fts(files_fts, rowid, name, path) VALUES ('delete', old.id, old.name, old.path);
  INSERT INTO files_fts(rowid, name, path) VALUES (new.id, new.name, new.path);
END;

CREATE TABLE IF NOT EXISTS tags (
  id INTEGER PRIMARY KEY,
  label TEXT UNIQUE,
  color TEXT
);

CREATE TABLE IF NOT EXISTS file_tags (
  file_id INTEGER REFERENCES files(id),
  tag_id INTEGER REFERENCES tags(id),
  PRIMARY KEY (file_id, tag_id)
);

CREATE TABLE IF NOT EXISTS collections (
  id INTEGER PRIMARY KEY,
  name TEXT,
  rule_json TEXT
);

CREATE TABLE IF NOT EXISTS activity_events (
  id INTEGER PRIMARY KEY,
  file_id INTEGER REFERENCES files(id),
  type TEXT, -- 'created' | 'modified' | 'deleted'
  occurred_at TEXT
);
-- `path`, `name` and `watched_path` were added after the CREATE TABLE above
-- first shipped, so the live activity watcher can record an event without
-- the file necessarily already existing in `files`. Both those columns and
-- their index are added in lib/db/client.ts's migrate() — never here (see
-- the scan_root lesson above: an index on a column schema.sql hasn't added
-- yet fails schema.sql's own db.exec before migrate() ever runs).

CREATE TABLE IF NOT EXISTS workspaces (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  section TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS scan_runs (
  id INTEGER PRIMARY KEY,
  root_path TEXT,
  started_at TEXT,
  finished_at TEXT,
  files_scanned INTEGER,
  status TEXT -- 'running' | 'completed' | 'failed' | 'cancelled'
);
