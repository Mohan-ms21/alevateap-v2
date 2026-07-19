---
name: Prototype versioning architecture
description: Two parallel versioning systems in the app — how they relate and which one the UI uses
---

## The two systems

### Old system (preserve, do not remove)
- Purpose: AI agent changelog tracking (`logChange` API)
- Storage: PostgreSQL `app_versions` table
- Seeded with: `INITIAL_VERSIONS` in `shared/schema.ts` (5 fake versions: v1.0, v1.5, v2.0, v2.1, v2.2-exp)
- Context: `client/src/context/VersionContext.tsx` — still provides `logChange`, `versions`, `selectedVersion`
- API: `/api/versions` routes in `server/routes.ts`
- UI: NOT shown to users anymore (the old Version History page is rewritten)

### New system (the real prototype management tooling)
- Purpose: Track frozen Git-backed prototype snapshots for handoff to developers
- Storage: `prototype-versions/versions.json` (file on disk, NOT database)
- API: `/api/prototype-versions` routes in `server/routes.ts` (read/write JSON file)
- UI: `/version-history` route → `VersionHistory.tsx` — completely rewritten
- Status model: Draft | Ready for dev | Archived
- One version has `currentDevReference: true` at a time

## Key invariants
- `prototype-versions/versions.json` starts empty — no fake/seeded versions ever
- Versions are created via CLI (`npm run prototype:version:create`), not via UI
- Frozen snapshots live at `public/versions/{versionId}/` — immutable once built
- The old VersionContext is still imported in App.tsx (for logChange); do NOT remove it

## VersionBanner
- Always shows "Working prototype" (we are always on the working build)
- Fetches from `/api/prototype-versions` to show current dev reference info
- Does NOT use VersionContext anymore

## TopNav
- Shows a simple "Working prototype" button (navigates to /version-history)
- The old version-switcher dropdown and Developer Mode toggle were removed

**Why:** The old system was a fake "demo feature" that made it look like AP 2.0 had internal version switching. The new system replaces it with real Git-backed snapshot management that product/dev teams actually need.
