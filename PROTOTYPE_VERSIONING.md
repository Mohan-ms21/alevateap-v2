# Prototype Versioning

Internal tooling for managing frozen AP 2.0 prototype snapshots.
This is **not** a customer-facing AP product feature.

---

## Purpose

Prototype versioning lets Product continue iterating on the working prototype
while developers have a stable, frozen reference to work from.

- **Working prototype** — always at `/` (the running Replit dev server). Changes freely.
- **Frozen snapshots** — stored at `public/versions/{versionId}/`. Immutable once built.
- **Current dev reference** — the version developers should use. One at a time.

---

## Version registry

All version metadata lives in:

```
prototype-versions/versions.json
```

Example structure (do not add fake versions — leave empty until real versions are created):

```json
{
  "currentDevReference": "v1.2.0",
  "versions": [
    {
      "versionId": "v1.0.0",
      "versionName": "Baseline document detail prototype",
      "status": "Archived",
      "gitRef": "abc1234",
      "gitTag": "prototype-v1.0.0",
      "url": "/versions/v1.0.0/",
      "createdAt": "2026-07-10T10:00:00Z",
      "createdBy": "Product",
      "readyForDev": true,
      "currentDevReference": false,
      "description": "Initial approved AP 2.0 prototype baseline.",
      "changeSummary": [
        "Document list",
        "Document detail page",
        "Basic approval tabs"
      ],
      "snapshotBuilt": true,
      "snapshotBuiltAt": "2026-07-10T10:05:00Z"
    }
  ]
}
```

---

## Statuses

| Status | Meaning |
|--------|---------|
| **Draft** | Under review. Not the developer reference. |
| **Ready for dev** | Finalized. Developers can use this. |
| **Archived** | Kept for historical reference only. |

Only **one version** has `currentDevReference: true` at a time.

---

## CLI scripts

### List all versions

```bash
npm run prototype:version:list
```

### Create a new version

```bash
npm run prototype:version:create -- --version v1.2.0 --name "Level-based approval routing"
```

Options:
- `--version` (required) — version ID in vX.Y.Z format
- `--name` (required) — human-readable name
- `--description` (optional) — longer description
- `--status` (optional) — `Draft` (default) or `Ready for dev`

This records the current Git commit SHA as the `gitRef`. It does **not** build
the snapshot — run `prototype:version:build` separately.

### Build a frozen snapshot

```bash
npm run prototype:version:build -- --version v1.2.0
```

This runs a Vite build of the **current working prototype** and stores it at
`public/versions/v1.2.0/`. Make sure you're on the correct Git commit first.

Frozen snapshots are **immutable** — the script refuses to overwrite one.

### Mark as current dev reference

```bash
npm run prototype:version:mark-ready -- --version v1.2.0
```

Sets the version to `Ready for dev` and marks it as `currentDevReference`.
Clears the flag from all other versions. Updates `/versions/current-dev/`
to redirect to this version.

---

## URLs

| URL | Points to |
|-----|-----------|
| `/` | Working prototype (always latest) |
| `/versions/current-dev/` | The current dev reference frozen snapshot |
| `/versions/v1.2.0/` | Frozen v1.2.0 snapshot |
| `/version-history` | Internal Prototype Versions management UI |

**Frozen versions are completely independent of the working prototype.**
Changing the working app does not affect a built snapshot.

---

## Typical workflow

1. Product works on the working prototype at `/`.
2. When ready to snapshot, run:
   ```bash
   npm run prototype:version:create -- --version v1.2.0 --name "My feature"
   npm run prototype:version:build -- --version v1.2.0
   npm run prototype:version:mark-ready -- --version v1.2.0
   ```
3. Share `/versions/v1.2.0/` or `/versions/current-dev/` with developers.
4. Product continues iterating on `/` without affecting v1.2.0.
5. When ready for the next version, repeat from step 2 with v1.3.0.

---

## Git tags

After creating a version, optionally create a matching Git tag:

```bash
git tag prototype-v1.2.0
git push origin prototype-v1.2.0
```

The script records the recommended tag name (`prototype-{versionId}`) in
the registry but does **not** create the Git tag automatically (Git operations
require appropriate credentials).

---

## Version immutability

Once a version is `Ready for dev`:
- Its snapshot at `public/versions/{versionId}/` must not be overwritten.
- Its `gitRef` must not be changed.
- If the prototype changes, create a new version (v1.3.0) instead.

---

## Visibility

This tooling is **internal only**. It does not appear in the AP 2.0 product UI
for any customer-facing role (AP Specialist, AP Manager, Approver, Buyer, etc.).

The Prototype Versions page at `/version-history` is visible only via direct
URL navigation — it is not linked from any customer-facing navigation.
