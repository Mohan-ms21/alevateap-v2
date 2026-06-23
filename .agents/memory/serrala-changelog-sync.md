---
name: Serrala changelog auto-sync
description: How AI agent changes get logged into the active draft's change log in the Serrala/Alevate AP automation prototype
---

## Mechanism

Two complementary paths for agent-written changelog entries to appear in the draft:

### 1. Static file (primary, reliable)
- File: `client/public/pending-changes.json` — append-only `{ entries: [{ id, text }] }`
- Frontend (`ChangeTracker.tsx`) polls this file every 10s + on tab focus
- Uses `localStorage["serrala-changelog-cursor"]` to track the last consumed entry `id`
- New entries (id > cursor) are fed into `logChange()` and cursor is updated
- **Agent workflow**: append entries with monotonically increasing IDs to the JSON file

### 2. Backend queue (secondary — works but curl stdout is garbled)
- `POST /api/changelog/entry` + `GET /api/changelog/pending` in `server/routes.ts`
- The POST route DOES work (confirmed `200` in Express logs), but curl in the Replit bash sandbox outputs garbled HTML to stdout (the actual HTTP response was correct)
- ChangeTracker no longer polls the backend queue — only the static file is used

**Why:** `curl` stdout is unreliable in Replit bash; Node.js `fetch` also picked up wrong content. Static file approach avoids all server-side write concerns.

## logChange deduplication
`logChange` in VersionContext deduplicates consecutive identical entries — same entry back-to-back is a no-op.

## Storage key
`serrala-version-state-v2` (localStorage). Legacy `v1` key is migrated on load. "Superseded" status values are migrated to "Deprecated" on load.
