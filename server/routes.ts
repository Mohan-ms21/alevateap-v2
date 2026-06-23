import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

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

  const httpServer = createServer(app);
  return httpServer;
}
