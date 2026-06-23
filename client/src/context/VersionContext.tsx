import { createContext, useContext, useState, useCallback, useEffect } from "react";

export type VersionStatus =
  | "Approved for development"
  | "Draft"
  | "Experimental"
  | "Superseded"
  | "Deprecated";

export type ChangeCategory = "version" | "navigation" | "role" | "settings" | "general";

export interface ChangeEntry {
  id: string;
  timestamp: string;
  description: string;
  category: ChangeCategory;
}

export interface AppVersion {
  id: string;
  number: string;
  status: VersionStatus;
  isCurrentBaseline: boolean;
  createdDate: string;
  lastUpdatedDate: string;
  description: string;
  implementationNote: string;
  changes: string;
  developmentRelevance: string;
  archived: boolean;
}

interface VersionContextType {
  versions: AppVersion[];
  selectedVersion: AppVersion;
  developerMode: boolean;
  changeLogs: Record<string, ChangeEntry[]>;
  setSelectedVersionId: (id: string) => void;
  setDeveloperMode: (val: boolean) => void;
  createDraftFromCurrent: () => void;
  promoteToApproved: (id: string) => void;
  markSuperseded: (id: string) => void;
  archiveVersion: (id: string) => void;
  updateVersion: (id: string, updates: Partial<Pick<AppVersion, "number" | "status" | "description" | "implementationNote" | "changes" | "developmentRelevance">>) => void;
  logChange: (description: string, category?: ChangeCategory) => void;
  visibleVersions: AppVersion[];
  resetToDefaults: () => void;
}

// ── Route → readable page name ──────────────────────────────────────────────
export const PAGE_NAMES: Record<string, string> = {
  "/": "Dashboard",
  "/invoices": "Invoices",
  "/approvals": "Approvals",
  "/exceptions": "Resolution Center",
  "/analytics": "Analytics",
  "/insights": "AI Insights",
  "/rules": "Business Rules",
  "/agents": "Digital Workforce",
  "/suppliers": "Suppliers",
  "/purchase-orders": "Purchase Orders",
  "/master-data": "Master Data",
  "/settings": "Settings",
  "/version-history": "Version History",
  "/users": "Users",
  "/onboarding": "Onboarding",
  "/chart-of-accounts": "Chart of Accounts",
};

export function routeToPageName(path: string): string {
  if (PAGE_NAMES[path]) return PAGE_NAMES[path];
  for (const [prefix, name] of Object.entries(PAGE_NAMES)) {
    if (prefix !== "/" && path.startsWith(prefix + "/")) return name;
  }
  return "Unknown page";
}

// ── Summary composer ─────────────────────────────────────────────────────────
export function composeChangeSummary(entries: ChangeEntry[]): string {
  if (entries.length === 0) return "No activity recorded yet.";

  const versionEntries = entries.filter((e) => e.category === "version");
  const pages = [...new Set(entries.filter((e) => e.category === "navigation").map((e) => e.description))];
  const roles = [...new Set(entries.filter((e) => e.category === "role").map((e) => e.description))];
  const settingsCount = entries.filter((e) => e.category === "settings").length;
  const generalEntries = entries.filter((e) => e.category === "general");

  const parts: string[] = [];

  if (versionEntries.length > 0) {
    parts.push(versionEntries[versionEntries.length - 1].description);
  }
  if (pages.length > 0) {
    const shown = pages.slice(0, 6);
    const extra = pages.length > 6 ? ` +${pages.length - 6} more` : "";
    parts.push(`Pages explored: ${shown.join(", ")}${extra}`);
  }
  if (roles.length > 0) {
    parts.push(`Roles tested: ${roles.join(", ")}`);
  }
  if (settingsCount > 0) {
    parts.push(`Settings reviewed: ${settingsCount} interaction${settingsCount !== 1 ? "s" : ""}`);
  }
  for (const g of generalEntries.slice(-3)) {
    parts.push(g.description);
  }

  return parts.join(". ");
}

// ── Initial data ─────────────────────────────────────────────────────────────
const INITIAL_VERSIONS: AppVersion[] = [
  {
    id: "v2-0",
    number: "2.0",
    status: "Approved for development",
    isCurrentBaseline: true,
    createdDate: "2026-03-01",
    lastUpdatedDate: "2026-05-15",
    description: "Full AP automation platform with AI matching, approval workflows, and ERP integration.",
    implementationNote: "This is the stable baseline. Use this version as the ground truth for all sprint work until v2.1 is promoted.",
    changes: "AI-powered invoice matching, 6-phase business rules engine, multi-role RBAC, ERP integration layer.",
    developmentRelevance: "Current development baseline — all active sprints target this scope.",
    archived: false,
  },
  {
    id: "v2-1",
    number: "2.1",
    status: "Draft",
    isCurrentBaseline: false,
    createdDate: "2026-05-20",
    lastUpdatedDate: "2026-06-18",
    description: "Adds supplier self-service portal and enhanced exception analytics dashboard.",
    implementationNote: "Work in progress. Supplier portal design not yet signed off. Do not implement until promoted to approved.",
    changes: "Supplier portal MVP, exception drill-down analytics, bulk approval actions, notification email templates.",
    developmentRelevance: "Under review. Not yet approved for development. Reference only.",
    archived: false,
  },
  {
    id: "v2-2-exp",
    number: "2.2-exp",
    status: "Experimental",
    isCurrentBaseline: false,
    createdDate: "2026-06-01",
    lastUpdatedDate: "2026-06-22",
    description: "Explores real-time AI agent co-pilot for exception resolution using LLM-guided suggestions.",
    implementationNote: "Experimental only — not committed to roadmap. Tech spike in progress. May be abandoned.",
    changes: "AI co-pilot panel in Resolution Center, streaming LLM suggestions, agent action logging.",
    developmentRelevance: "Experimental spike. Not approved for production development.",
    archived: false,
  },
  {
    id: "v1-5",
    number: "1.5",
    status: "Superseded",
    isCurrentBaseline: false,
    createdDate: "2025-10-01",
    lastUpdatedDate: "2026-02-28",
    description: "Manual AP processing with basic three-way matching and linear approval chains.",
    implementationNote: "Superseded by v2.0. Keep for historical reference only.",
    changes: "Three-way matching, sequential approvals, basic vendor master, PDF invoice upload.",
    developmentRelevance: "No longer relevant for active development. Historical reference only.",
    archived: false,
  },
  {
    id: "v1-0",
    number: "1.0",
    status: "Deprecated",
    isCurrentBaseline: false,
    createdDate: "2025-04-01",
    lastUpdatedDate: "2025-09-30",
    description: "Initial prototype for AP automation concept validation.",
    implementationNote: "Deprecated. Do not reference for implementation decisions.",
    changes: "Invoice capture, manual routing, basic vendor list, export to CSV.",
    developmentRelevance: "Deprecated — no relevance to current scope.",
    archived: false,
  },
];

const INITIAL_SEED_LOGS: Record<string, ChangeEntry[]> = {
  "v2-1": [
    {
      id: "seed-1",
      timestamp: "2026-05-20T09:00:00.000Z",
      description: "Draft created from v2.0",
      category: "version",
    },
  ],
};

// ── Persistence ───────────────────────────────────────────────────────────────
const STORAGE_KEY = "serrala-version-state-v1";

interface PersistedState {
  versions: AppVersion[];
  changeLogs: Record<string, ChangeEntry[]>;
  selectedVersionId: string;
  developerMode: boolean;
}

function loadState(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedState;
    // Basic validation — must have versions array
    if (!Array.isArray(parsed.versions) || parsed.versions.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveState(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

// ── Context ───────────────────────────────────────────────────────────────────
const VersionContext = createContext<VersionContextType | null>(null);

export function VersionProvider({ children }: { children: React.ReactNode }) {
  const [versions, setVersions] = useState<AppVersion[]>(() => {
    return loadState()?.versions ?? INITIAL_VERSIONS;
  });
  const [developerMode, setDeveloperModeRaw] = useState<boolean>(() => {
    return loadState()?.developerMode ?? false;
  });
  const [selectedVersionId, setSelectedVersionIdRaw] = useState<string>(() => {
    const saved = loadState();
    if (saved?.selectedVersionId) return saved.selectedVersionId;
    return INITIAL_VERSIONS.find((v) => v.isCurrentBaseline)?.id ?? INITIAL_VERSIONS[0].id;
  });
  const [changeLogs, setChangeLogs] = useState<Record<string, ChangeEntry[]>>(() => {
    return loadState()?.changeLogs ?? INITIAL_SEED_LOGS;
  });

  // Persist every time state changes
  useEffect(() => {
    saveState({ versions, changeLogs, selectedVersionId, developerMode });
  }, [versions, changeLogs, selectedVersionId, developerMode]);

  const visibleVersions = developerMode
    ? versions.filter((v) => v.status !== "Experimental" && !v.archived)
    : versions.filter((v) => !v.archived);

  const selectedVersion =
    versions.find((v) => v.id === selectedVersionId) ??
    versions.filter((v) => !v.archived)[0] ??
    versions[0];

  const setSelectedVersionId = useCallback((id: string) => {
    setSelectedVersionIdRaw(id);
  }, []);

  // ── Log a change to all active Draft versions ────────────────────────────
  const logChange = useCallback(
    (description: string, category: ChangeCategory = "general") => {
      const today = new Date().toISOString().split("T")[0];
      const entry: ChangeEntry = {
        id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
        description,
        category,
      };

      setChangeLogs((prev) => {
        const next = { ...prev };
        versions.forEach((v) => {
          if (v.status !== "Draft" || v.archived) return;
          const existing = prev[v.id] ?? [];
          if (category === "navigation" && existing.some((e) => e.category === "navigation" && e.description === description)) return;
          if (category === "role" && existing.some((e) => e.category === "role" && e.description === description)) return;
          next[v.id] = [...existing, entry];
        });
        return next;
      });

      setVersions((prev) =>
        prev.map((v) => {
          if (v.status !== "Draft" || v.archived) return v;
          const existingLog = changeLogs[v.id] ?? [];
          if (category === "navigation" && existingLog.some((e) => e.category === "navigation" && e.description === description)) return v;
          if (category === "role" && existingLog.some((e) => e.category === "role" && e.description === description)) return v;
          const newLog = [...existingLog, entry];
          return { ...v, changes: composeChangeSummary(newLog), lastUpdatedDate: today };
        })
      );
    },
    [versions, changeLogs]
  );

  // ── Developer mode ───────────────────────────────────────────────────────
  const setDeveloperMode = useCallback(
    (val: boolean) => {
      setDeveloperModeRaw(val);
      if (val) {
        const baseline = versions.find((v) => v.isCurrentBaseline);
        if (baseline) setSelectedVersionIdRaw(baseline.id);
      }
    },
    [versions]
  );

  // ── Create draft ─────────────────────────────────────────────────────────
  const createDraftFromCurrent = useCallback(() => {
    const base = versions.find((v) => v.id === selectedVersionId);
    if (!base) return;
    const parts = base.number.split(".");
    const minor = parseInt(parts[1] ?? "0") + 1;
    const newNumber = `${parts[0]}.${minor}`;
    const today = new Date().toISOString().split("T")[0];
    const newId = `v${parts[0]}-${minor}-draft-${Date.now()}`;

    const seedEntry: ChangeEntry = {
      id: `seed-${Date.now()}`,
      timestamp: new Date().toISOString(),
      description: `Draft created from v${base.number}`,
      category: "version",
    };

    const newVersion: AppVersion = {
      id: newId,
      number: newNumber,
      status: "Draft",
      isCurrentBaseline: false,
      createdDate: today,
      lastUpdatedDate: today,
      description: `Draft based on v${base.number}.`,
      implementationNote: `Created from v${base.number}. Update description and implementation notes before promoting.`,
      changes: composeChangeSummary([seedEntry]),
      developmentRelevance: "New draft. Not yet approved for development.",
      archived: false,
    };

    setChangeLogs((prev) => ({ ...prev, [newId]: [seedEntry] }));
    setVersions((prev) => [newVersion, ...prev]);
    setSelectedVersionIdRaw(newId);
  }, [versions, selectedVersionId]);

  // ── Promote ──────────────────────────────────────────────────────────────
  const promoteToApproved = useCallback((id: string) => {
    const today = new Date().toISOString().split("T")[0];
    setVersions((prev) =>
      prev.map((v) => {
        if (v.id === id) {
          return { ...v, status: "Approved for development" as VersionStatus, isCurrentBaseline: true, lastUpdatedDate: today };
        }
        if (v.isCurrentBaseline) {
          return { ...v, isCurrentBaseline: false, status: "Superseded" as VersionStatus, lastUpdatedDate: today };
        }
        return v;
      })
    );
    setSelectedVersionIdRaw(id);
  }, []);

  // ── Supersede ────────────────────────────────────────────────────────────
  const markSuperseded = useCallback((id: string) => {
    const today = new Date().toISOString().split("T")[0];
    setVersions((prev) =>
      prev.map((v) =>
        v.id === id
          ? { ...v, status: "Superseded" as VersionStatus, isCurrentBaseline: false, lastUpdatedDate: today }
          : v
      )
    );
  }, []);

  // ── Archive ──────────────────────────────────────────────────────────────
  const archiveVersion = useCallback(
    (id: string) => {
      setVersions((prev) => prev.map((v) => (v.id === id ? { ...v, archived: true } : v)));
      if (selectedVersionId === id) {
        const baseline = versions.find((v) => v.isCurrentBaseline && v.id !== id);
        const fallback = versions.find((v) => !v.archived && v.id !== id);
        setSelectedVersionIdRaw(baseline?.id ?? fallback?.id ?? versions[0].id);
      }
    },
    [selectedVersionId, versions]
  );

  // ── Update version details ───────────────────────────────────────────────
  const updateVersion = useCallback(
    (
      id: string,
      updates: Partial<Pick<AppVersion, "number" | "status" | "description" | "implementationNote" | "changes" | "developmentRelevance">>
    ) => {
      const today = new Date().toISOString().split("T")[0];
      setVersions((prev) =>
        prev.map((v) => {
          if (v.id !== id) return v;
          const updated = { ...v, ...updates, lastUpdatedDate: today };
          // If status is being changed away from "Approved for development", unset baseline
          if (updates.status && updates.status !== "Approved for development" && v.isCurrentBaseline) {
            updated.isCurrentBaseline = false;
          }
          return updated;
        })
      );
    },
    []
  );

  // ── Reset to factory defaults ─────────────────────────────────────────────
  const resetToDefaults = useCallback(() => {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    setVersions(INITIAL_VERSIONS);
    setChangeLogs(INITIAL_SEED_LOGS);
    setDeveloperModeRaw(false);
    setSelectedVersionIdRaw(INITIAL_VERSIONS.find((v) => v.isCurrentBaseline)?.id ?? INITIAL_VERSIONS[0].id);
  }, []);

  return (
    <VersionContext.Provider
      value={{
        versions,
        selectedVersion,
        developerMode,
        changeLogs,
        setSelectedVersionId,
        setDeveloperMode,
        createDraftFromCurrent,
        promoteToApproved,
        markSuperseded,
        archiveVersion,
        updateVersion,
        logChange,
        visibleVersions,
        resetToDefaults,
      }}
    >
      {children}
    </VersionContext.Provider>
  );
}

export function useVersion() {
  const ctx = useContext(VersionContext);
  if (!ctx) throw new Error("useVersion must be used within VersionProvider");
  return ctx;
}

export const STATUS_CONFIG: Record<
  VersionStatus,
  { label: string; color: string; bg: string; darkColor: string; darkBg: string }
> = {
  "Approved for development": {
    label: "Approved",
    color: "text-emerald-700",
    bg: "bg-emerald-50 border-emerald-200",
    darkColor: "dark:text-emerald-400",
    darkBg: "dark:bg-emerald-950/40 dark:border-emerald-800",
  },
  Draft: {
    label: "Draft",
    color: "text-blue-700",
    bg: "bg-blue-50 border-blue-200",
    darkColor: "dark:text-blue-400",
    darkBg: "dark:bg-blue-950/40 dark:border-blue-800",
  },
  Experimental: {
    label: "Experimental",
    color: "text-violet-700",
    bg: "bg-violet-50 border-violet-200",
    darkColor: "dark:text-violet-400",
    darkBg: "dark:bg-violet-950/40 dark:border-violet-800",
  },
  Superseded: {
    label: "Superseded",
    color: "text-slate-600",
    bg: "bg-slate-50 border-slate-200",
    darkColor: "dark:text-slate-400",
    darkBg: "dark:bg-slate-900/40 dark:border-slate-700",
  },
  Deprecated: {
    label: "Deprecated",
    color: "text-red-700",
    bg: "bg-red-50 border-red-200",
    darkColor: "dark:text-red-400",
    darkBg: "dark:bg-red-950/40 dark:border-red-800",
  },
};

// Keep exporting SEED_LOGS for any backward compat references
export const SEED_LOGS = INITIAL_SEED_LOGS;
