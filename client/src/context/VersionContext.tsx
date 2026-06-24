import { createContext, useContext, useState, useCallback, useEffect } from "react";

export type VersionStatus =
  | "Approved for development"
  | "Draft"
  | "Experimental"
  | "Deprecated";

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
  setSelectedVersionId: (id: string) => void;
  setDeveloperMode: (val: boolean) => void;
  createDraftFromCurrent: () => void;
  promoteToApproved: (id: string) => void;
  markSuperseded: (id: string) => void;
  archiveVersion: (id: string) => void;
  updateVersion: (id: string, updates: Partial<Pick<AppVersion, "number" | "status" | "description" | "implementationNote" | "changes" | "developmentRelevance">>) => void;
  logChange: (entry: string) => void;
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
    status: "Deprecated",
    isCurrentBaseline: false,
    createdDate: "2025-10-01",
    lastUpdatedDate: "2026-02-28",
    description: "Manual AP processing with basic three-way matching and linear approval chains.",
    implementationNote: "Deprecated by v2.0. Keep for historical reference only.",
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

// ── Persistence ───────────────────────────────────────────────────────────────
const STORAGE_KEY = "serrala-version-state-v2";
const LEGACY_KEY = "serrala-version-state-v1";
const SEED_VERSION = "2026-06-23";

const INITIAL_VERSION_IDS = new Set(INITIAL_VERSIONS.map((v) => v.id));

interface PersistedState {
  versions: AppVersion[];
  selectedVersionId: string;
  developerMode: boolean;
  seedVersion?: string;
}

function migrateVersionStatus(status: string): VersionStatus {
  if (status === "Superseded") return "Deprecated";
  return status as VersionStatus;
}

function migrateVersions(vers: AppVersion[]): AppVersion[] {
  return vers.map((v) => ({ ...v, status: migrateVersionStatus(v.status as string) }));
}

function mergeWithInitial(persisted: AppVersion[]): AppVersion[] {
  const userDrafts = persisted.filter((v) => !INITIAL_VERSION_IDS.has(v.id));
  return [...INITIAL_VERSIONS, ...userDrafts];
}

function loadState(): PersistedState | null {
  for (const key of [STORAGE_KEY, LEGACY_KEY]) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as PersistedState & { changeLogs?: unknown };
      if (!Array.isArray(parsed.versions) || parsed.versions.length === 0) continue;
      const migrated: PersistedState = {
        versions: migrateVersions(parsed.versions),
        selectedVersionId: parsed.selectedVersionId ?? "",
        developerMode: parsed.developerMode ?? false,
        seedVersion: parsed.seedVersion,
      };
      if (key === LEGACY_KEY) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
          localStorage.removeItem(LEGACY_KEY);
        } catch {}
      }
      return migrated;
    } catch {}
  }
  return null;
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
    const saved = loadState();
    if (!saved) return INITIAL_VERSIONS;
    const needsReseed = saved.seedVersion !== SEED_VERSION;
    const merged = mergeWithInitial(saved.versions);
    if (needsReseed) {
      saveState({ ...saved, versions: merged, seedVersion: SEED_VERSION });
    }
    return merged;
  });
  const [developerMode, setDeveloperModeRaw] = useState<boolean>(() => {
    return loadState()?.developerMode ?? false;
  });
  const [selectedVersionId, setSelectedVersionIdRaw] = useState<string>(() => {
    const saved = loadState();
    if (saved?.selectedVersionId) return saved.selectedVersionId;
    return INITIAL_VERSIONS.find((v) => v.isCurrentBaseline)?.id ?? INITIAL_VERSIONS[0].id;
  });

  useEffect(() => {
    saveState({ versions, selectedVersionId, developerMode, seedVersion: SEED_VERSION });
  }, [versions, selectedVersionId, developerMode]);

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
    const today = new Date().toISOString().split("T")[0];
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

    setVersions((prev) => [newVersion, ...prev]);
    setSelectedVersionIdRaw(newId);
  }, [versions]);

  // ── Promote ──────────────────────────────────────────────────────────────
  const promoteToApproved = useCallback((id: string) => {
    const today = new Date().toISOString().split("T")[0];
    setVersions((prev) =>
      prev.map((v) => {
        if (v.id === id) {
          return { ...v, status: "Approved for development" as VersionStatus, isCurrentBaseline: true, lastUpdatedDate: today };
        }
        if (v.isCurrentBaseline) {
          return { ...v, isCurrentBaseline: false, status: "Deprecated" as VersionStatus, lastUpdatedDate: today };
        }
        return v;
      })
    );
    setSelectedVersionIdRaw(id);
  }, []);

  // ── Mark deprecated (replaces Superseded) ────────────────────────────────
  const markSuperseded = useCallback((id: string) => {
    const today = new Date().toISOString().split("T")[0];
    setVersions((prev) =>
      prev.map((v) =>
        v.id === id
          ? { ...v, status: "Deprecated" as VersionStatus, isCurrentBaseline: false, lastUpdatedDate: today }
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
          if (updates.status && updates.status !== "Approved for development" && v.isCurrentBaseline) {
            updated.isCurrentBaseline = false;
          }
          return updated;
        })
      );
    },
    []
  );

  // ── Log change into the latest draft ─────────────────────────────────────
  const logChange = useCallback((entry: string) => {
    const today = new Date().toISOString().split("T")[0];
    setVersions((prev) => {
      const draft = prev.find((v) => v.status === "Draft" && !v.archived);
      if (!draft) return prev;
      const newEntry = `[${today}] ${entry}`;
      const existing = draft.changes.trim();
      if (existing === newEntry || existing.endsWith("\n" + newEntry)) return prev;
      return prev.map((v) =>
        v.id === draft.id
          ? { ...v, changes: existing ? `${existing}\n${newEntry}` : newEntry, lastUpdatedDate: today }
          : v
      );
    });
  }, []);

  // ── Reset to factory defaults ─────────────────────────────────────────────
  const resetToDefaults = useCallback(() => {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    setVersions(INITIAL_VERSIONS);
    setDeveloperModeRaw(false);
    setSelectedVersionIdRaw(INITIAL_VERSIONS.find((v) => v.isCurrentBaseline)?.id ?? INITIAL_VERSIONS[0].id);
  }, []);

  return (
    <VersionContext.Provider
      value={{
        versions,
        selectedVersion,
        developerMode,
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
  Deprecated: {
    label: "Deprecated",
    color: "text-red-700",
    bg: "bg-red-50 border-red-200",
    darkColor: "dark:text-red-400",
    darkBg: "dark:bg-red-950/40 dark:border-red-800",
  },
};
