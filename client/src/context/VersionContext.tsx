import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { AppVersion, VersionStatus } from "@shared/schema";
import { INITIAL_VERSIONS } from "@shared/schema";

export type { VersionStatus, AppVersion };

interface VersionContextType {
  versions: AppVersion[];
  selectedVersion: AppVersion;
  developerMode: boolean;
  isLoading: boolean;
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

// ── UI-only preferences (per-browser, not version state) ─────────────────────
const UI_PREFS_KEY = "serrala-ui-prefs-v1";

interface UIPrefs {
  selectedVersionId: string;
  developerMode: boolean;
}

function loadUIPrefs(): UIPrefs {
  try {
    const raw = localStorage.getItem(UI_PREFS_KEY);
    if (raw) return JSON.parse(raw) as UIPrefs;
  } catch {}
  return { selectedVersionId: "", developerMode: false };
}

function saveUIPrefs(prefs: UIPrefs): void {
  try {
    localStorage.setItem(UI_PREFS_KEY, JSON.stringify(prefs));
  } catch {}
}

const PLACEHOLDER_VERSION: AppVersion = INITIAL_VERSIONS.find((v) => v.isCurrentBaseline) ?? INITIAL_VERSIONS[0];

// ── Context ───────────────────────────────────────────────────────────────────
const VersionContext = createContext<VersionContextType | null>(null);

export function VersionProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();

  const { data: versions = [], isLoading } = useQuery<AppVersion[]>({
    queryKey: ["/api/versions"],
  });

  const prefs = loadUIPrefs();
  const [selectedVersionId, setSelectedVersionIdRaw] = useState<string>(prefs.selectedVersionId);
  const [developerMode, setDeveloperModeRaw] = useState<boolean>(prefs.developerMode);

  useEffect(() => {
    saveUIPrefs({ selectedVersionId, developerMode });
  }, [selectedVersionId, developerMode]);

  // Once versions load, ensure selectedVersionId points to a valid version
  useEffect(() => {
    if (versions.length === 0) return;
    const valid = versions.find((v) => v.id === selectedVersionId && !v.archived);
    if (!valid) {
      const baseline = versions.find((v) => v.isCurrentBaseline && !v.archived);
      const fallback = versions.find((v) => !v.archived);
      setSelectedVersionIdRaw(baseline?.id ?? fallback?.id ?? versions[0].id);
    }
  }, [versions, selectedVersionId]);

  const visibleVersions = developerMode
    ? versions.filter((v) => v.status !== "Experimental" && !v.archived)
    : versions.filter((v) => !v.archived);

  const selectedVersion: AppVersion =
    versions.find((v) => v.id === selectedVersionId) ??
    versions.find((v) => v.isCurrentBaseline && !v.archived) ??
    versions.find((v) => !v.archived) ??
    PLACEHOLDER_VERSION;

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
  const createDraftMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/versions");
      return res.json() as Promise<AppVersion>;
    },
    onSuccess: (newVersion) => {
      queryClient.invalidateQueries({ queryKey: ["/api/versions"] });
      setSelectedVersionIdRaw(newVersion.id);
    },
  });

  const createDraftFromCurrent = useCallback(() => {
    createDraftMutation.mutate();
  }, [createDraftMutation]);

  // ── Promote ──────────────────────────────────────────────────────────────
  const promoteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/versions/${id}/promote`);
      return res.json();
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["/api/versions"] });
      setSelectedVersionIdRaw(id);
    },
  });

  const promoteToApproved = useCallback((id: string) => {
    promoteMutation.mutate(id);
  }, [promoteMutation]);

  // ── Mark deprecated ──────────────────────────────────────────────────────
  const deprecateMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/versions/${id}/deprecate`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/versions"] });
    },
  });

  const markSuperseded = useCallback((id: string) => {
    deprecateMutation.mutate(id);
  }, [deprecateMutation]);

  // ── Archive ──────────────────────────────────────────────────────────────
  const archiveMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/versions/${id}/archive`);
      return res.json();
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["/api/versions"] });
      if (selectedVersionId === id) {
        const baseline = versions.find((v) => v.isCurrentBaseline && v.id !== id);
        const fallback = versions.find((v) => !v.archived && v.id !== id);
        setSelectedVersionIdRaw(baseline?.id ?? fallback?.id ?? "");
      }
    },
  });

  const archiveVersion = useCallback((id: string) => {
    archiveMutation.mutate(id);
  }, [archiveMutation]);

  // ── Update version details ───────────────────────────────────────────────
  const updateMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<AppVersion> }) => {
      const res = await apiRequest("PATCH", `/api/versions/${id}`, updates);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/versions"] });
    },
  });

  const updateVersion = useCallback(
    (
      id: string,
      updates: Partial<Pick<AppVersion, "number" | "status" | "description" | "implementationNote" | "changes" | "developmentRelevance">>
    ) => {
      updateMutation.mutate({ id, updates });
    },
    [updateMutation]
  );

  // ── Log change into the latest draft ─────────────────────────────────────
  const logChangeMutation = useMutation({
    mutationFn: async (entry: string) => {
      const res = await apiRequest("POST", "/api/versions/log-change", { entry });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/versions"] });
    },
  });

  const logChange = useCallback((entry: string) => {
    logChangeMutation.mutate(entry);
  }, [logChangeMutation]);

  // ── Reset to factory defaults ─────────────────────────────────────────────
  const resetMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/versions/reset");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/versions"] });
      setDeveloperModeRaw(false);
      setSelectedVersionIdRaw("");
    },
  });

  const resetToDefaults = useCallback(() => {
    resetMutation.mutate();
  }, [resetMutation]);

  return (
    <VersionContext.Provider
      value={{
        versions,
        selectedVersion,
        developerMode,
        isLoading,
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
