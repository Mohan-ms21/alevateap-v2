import { createContext, useContext, useState, useCallback } from "react";

export type VersionStatus =
  | "Approved for development"
  | "Draft"
  | "Experimental"
  | "Superseded"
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
  visibleVersions: AppVersion[];
}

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

const VersionContext = createContext<VersionContextType | null>(null);

export function VersionProvider({ children }: { children: React.ReactNode }) {
  const [versions, setVersions] = useState<AppVersion[]>(INITIAL_VERSIONS);
  const [developerMode, setDeveloperMode] = useState(false);
  const [selectedVersionId, setSelectedVersionId] = useState<string>(
    INITIAL_VERSIONS.find((v) => v.isCurrentBaseline)?.id ?? INITIAL_VERSIONS[0].id
  );

  const visibleVersions = developerMode
    ? versions.filter((v) => v.status !== "Experimental" && !v.archived)
    : versions.filter((v) => !v.archived);

  const selectedVersion =
    versions.find((v) => v.id === selectedVersionId) ?? versions.filter((v) => !v.archived)[0] ?? versions[0];

  const handleSetDeveloperMode = useCallback(
    (val: boolean) => {
      setDeveloperMode(val);
      if (val) {
        const baseline = versions.find((v) => v.isCurrentBaseline);
        if (baseline) setSelectedVersionId(baseline.id);
      }
    },
    [versions]
  );

  const createDraftFromCurrent = useCallback(() => {
    const base = versions.find((v) => v.id === selectedVersionId);
    if (!base) return;
    const parts = base.number.split(".");
    const minor = parseInt(parts[1] ?? "0") + 1;
    const newNumber = `${parts[0]}.${minor}`;
    const today = new Date().toISOString().split("T")[0];
    const newVersion: AppVersion = {
      id: `v${parts[0]}-${minor}-draft-${Date.now()}`,
      number: newNumber,
      status: "Draft",
      isCurrentBaseline: false,
      createdDate: today,
      lastUpdatedDate: today,
      description: `Draft based on ${base.number}.`,
      implementationNote: `Created from ${base.number}. Update description and implementation notes before promoting.`,
      changes: "Pending — define scope before promoting to approved.",
      developmentRelevance: "New draft. Not yet approved for development.",
      archived: false,
    };
    setVersions((prev) => [newVersion, ...prev]);
    setSelectedVersionId(newVersion.id);
  }, [versions, selectedVersionId]);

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
  }, []);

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

  const archiveVersion = useCallback(
    (id: string) => {
      setVersions((prev) => prev.map((v) => (v.id === id ? { ...v, archived: true } : v)));
      if (selectedVersionId === id) {
        const baseline = versions.find((v) => v.isCurrentBaseline && v.id !== id);
        const fallback = versions.find((v) => !v.archived && v.id !== id);
        setSelectedVersionId(baseline?.id ?? fallback?.id ?? versions[0].id);
      }
    },
    [selectedVersionId, versions]
  );

  return (
    <VersionContext.Provider
      value={{
        versions,
        selectedVersion,
        developerMode,
        setSelectedVersionId,
        setDeveloperMode: handleSetDeveloperMode,
        createDraftFromCurrent,
        promoteToApproved,
        markSuperseded,
        archiveVersion,
        visibleVersions,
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
