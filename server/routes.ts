import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import type { AppVersion, VersionStatus } from "@shared/schema";

// ── Changelog queue (in-memory, consumed by frontend polling) ─────────────────
const changelogQueue: string[] = [];

export async function registerRoutes(app: Express): Promise<Server> {
  // Append a change log entry (called by the AI agent after code changes)
  app.post("/api/changelog/entry", (req, res) => {
    const { entry } = req.body as { entry?: string };
    if (typeof entry === "string" && entry.trim()) {
      changelogQueue.push(entry.trim());
    }
    res.json({ ok: true });
  });

  // Return and clear all pending entries (polled by the frontend)
  app.get("/api/changelog/pending", (_req, res) => {
    const entries = [...changelogQueue];
    changelogQueue.length = 0;
    res.json({ entries });
  });

  // ── Version API ─────────────────────────────────────────────────────────────

  // GET all versions
  app.get("/api/versions", async (_req, res) => {
    const versions = await storage.getVersions();
    res.json(versions);
  });

  // POST create a new draft version
  app.post("/api/versions", async (req, res) => {
    const versions = await storage.getVersions();
    let maxMajor = 1, maxMinor = 0;
    for (const v of versions) {
      const parts = v.number.split(".");
      const major = parseInt(parts[0]) || 0;
      const minor = parseInt(parts[1]) || 0;
      if (major > maxMajor || (major === maxMajor && minor > maxMinor)) {
        maxMajor = major;
        maxMinor = minor;
      }
    }
    const newMinor = maxMinor + 1;
    const newNumber = `${maxMajor}.${newMinor}`;
    const newId = `v${maxMajor}-${newMinor}-draft-${Date.now()}`;
    const today = new Date().toISOString().split("T")[0];

    const newVersion: AppVersion = {
      id: newId,
      number: newNumber,
      status: "Draft",
      isCurrentBaseline: false,
      createdDate: today,
      lastUpdatedDate: today,
      description: `Draft v${newNumber}.`,
      implementationNote: `New draft. Update description before promoting.`,
      changes: `[${today}] Draft v${newNumber} created.`,
      developmentRelevance: "New draft. Not yet approved for development.",
      archived: false,
    };

    const created = await storage.createVersion(newVersion);
    res.json(created);
  });

  // PATCH update a version's fields
  app.patch("/api/versions/:id", async (req, res) => {
    const { id } = req.params;
    const updates = req.body as Partial<Pick<AppVersion, "number" | "status" | "description" | "implementationNote" | "changes" | "developmentRelevance">>;
    const today = new Date().toISOString().split("T")[0];

    const existing = await storage.getVersion(id);
    if (!existing) {
      res.status(404).json({ error: "Version not found" });
      return;
    }

    const patch: Partial<AppVersion> = { ...updates, lastUpdatedDate: today };
    if (updates.status && updates.status !== "Approved for development" && existing.isCurrentBaseline) {
      patch.isCurrentBaseline = false;
    }

    const updated = await storage.updateVersion(id, patch);
    res.json(updated);
  });

  // POST promote a version to "Approved for development" and make it the baseline
  app.post("/api/versions/:id/promote", async (req, res) => {
    const { id } = req.params;
    const today = new Date().toISOString().split("T")[0];

    const versions = await storage.getVersions();
    const target = versions.find((v) => v.id === id);
    if (!target) {
      res.status(404).json({ error: "Version not found" });
      return;
    }

    const updated: AppVersion[] = [];
    for (const v of versions) {
      if (v.id === id) {
        updated.push(await storage.updateVersion(v.id, {
          status: "Approved for development",
          isCurrentBaseline: true,
          lastUpdatedDate: today,
        }) as AppVersion);
      } else if (v.isCurrentBaseline) {
        updated.push(await storage.updateVersion(v.id, {
          isCurrentBaseline: false,
          status: "Deprecated",
          lastUpdatedDate: today,
        }) as AppVersion);
      } else {
        updated.push(v);
      }
    }

    res.json(updated);
  });

  // POST mark a version as deprecated
  app.post("/api/versions/:id/deprecate", async (req, res) => {
    const { id } = req.params;
    const today = new Date().toISOString().split("T")[0];

    const existing = await storage.getVersion(id);
    if (!existing) {
      res.status(404).json({ error: "Version not found" });
      return;
    }

    const updated = await storage.updateVersion(id, {
      status: "Deprecated",
      isCurrentBaseline: false,
      lastUpdatedDate: today,
    });
    res.json(updated);
  });

  // POST archive a version
  app.post("/api/versions/:id/archive", async (req, res) => {
    const { id } = req.params;
    const today = new Date().toISOString().split("T")[0];

    const existing = await storage.getVersion(id);
    if (!existing) {
      res.status(404).json({ error: "Version not found" });
      return;
    }

    const updated = await storage.updateVersion(id, { archived: true, lastUpdatedDate: today });
    res.json(updated);
  });

  // POST log a change entry into the latest draft
  app.post("/api/versions/log-change", async (req, res) => {
    const { entry } = req.body as { entry?: string };
    if (typeof entry !== "string" || !entry.trim()) {
      res.status(400).json({ error: "entry is required" });
      return;
    }

    const today = new Date().toISOString().split("T")[0];
    const versions = await storage.getVersions();
    const draft = versions.find((v) => v.status === "Draft" && !v.archived);
    if (!draft) {
      res.json({ ok: false, reason: "no active draft" });
      return;
    }

    const newEntry = `[${today}] ${entry.trim()}`;
    const existing = draft.changes.trim();
    if (existing === newEntry || existing.endsWith("\n" + newEntry)) {
      res.json({ ok: true });
      return;
    }

    const updatedChanges = existing ? `${existing}\n${newEntry}` : newEntry;
    await storage.updateVersion(draft.id, { changes: updatedChanges, lastUpdatedDate: today });
    res.json({ ok: true });
  });

  // POST reset versions to factory defaults
  app.post("/api/versions/reset", async (_req, res) => {
    const versions = await storage.resetVersions();
    res.json(versions);
  });

  const httpServer = createServer(app);
  return httpServer;
}
