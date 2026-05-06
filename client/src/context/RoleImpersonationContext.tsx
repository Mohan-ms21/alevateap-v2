import { createContext, useContext, useState, useEffect, useCallback } from "react";

// ─── Types ──────────────────────────────────────────────────────────────────
export type SystemRole =
  | "Admin"
  | "AP Manager"
  | "AP Specialist"
  | "Approver"
  | "Buyer"
  | "Requisitioner"
  | "MDM Specialist";

export type ModuleKey =
  | "dashboard"
  | "invoices"
  | "approvals"
  | "resolution-center"
  | "ai-insights"
  | "analytics"
  | "suppliers"
  | "purchase-orders"
  | "master-data"
  | "business-rules"
  | "digital-workforce"
  | "settings";

export interface MockUser {
  name: string;
  email: string;
  initials: string;
  department: string;
  entityScope: string[];
  erpScope: string[];
  doaLimit?: number;
}

// ─── Mock Users per Role ─────────────────────────────────────────────────────
export const MOCK_USERS: Record<SystemRole, MockUser> = {
  Admin: {
    name: "Mohanraja Sivakumar",
    email: "mohanraja.sivakumar@serrala.com",
    initials: "MS",
    department: "IT",
    entityScope: ["Global"],
    erpScope: ["All ERPs"],
  },
  "AP Manager": {
    name: "Mohan Kumar",
    email: "mohan@serrala.com",
    initials: "MK",
    department: "Finance",
    entityScope: ["US-100", "CA-300", "DE-200"],
    erpScope: ["SAP", "Oracle"],
  },
  "AP Specialist": {
    name: "Sarah Johnson",
    email: "sarah.johnson@company.com",
    initials: "SJ",
    department: "Finance",
    entityScope: ["US-100", "CA-300"],
    erpScope: ["SAP"],
  },
  Approver: {
    name: "Mike Chen",
    email: "mike.chen@company.com",
    initials: "MC",
    department: "Operations",
    entityScope: ["US-100"],
    erpScope: ["SAP"],
    doaLimit: 25000,
  },
  Buyer: {
    name: "David Lee",
    email: "david.lee@company.com",
    initials: "DL",
    department: "Procurement",
    entityScope: ["US-100", "US-101"],
    erpScope: ["SAP"],
  },
  Requisitioner: {
    name: "Lisa Wang",
    email: "lisa.wang@company.com",
    initials: "LW",
    department: "Operations",
    entityScope: ["US-100"],
    erpScope: ["SAP"],
  },
  "MDM Specialist": {
    name: "Rachel Green",
    email: "rachel.green@company.com",
    initials: "RG",
    department: "Master Data",
    entityScope: ["Global"],
    erpScope: ["All ERPs"],
  },
};

// ─── Route → Module mapping ──────────────────────────────────────────────────
const ROUTE_MODULE_MAP: Array<[string, ModuleKey]> = [
  ["/invoices", "invoices"],
  ["/approvals", "approvals"],
  ["/exceptions", "resolution-center"],
  ["/insights", "ai-insights"],
  ["/analytics", "analytics"],
  ["/suppliers", "suppliers"],
  ["/purchase-orders", "purchase-orders"],
  ["/master-data", "master-data"],
  ["/rules", "business-rules"],
  ["/agents", "digital-workforce"],
  ["/settings", "settings"],
  ["/", "dashboard"],
];

// ─── Module Access per Role ──────────────────────────────────────────────────
const ROLE_MODULES: Record<SystemRole, ModuleKey[]> = {
  Admin: [
    "dashboard", "invoices", "approvals", "resolution-center", "ai-insights",
    "analytics", "suppliers", "purchase-orders", "master-data",
    "business-rules", "digital-workforce", "settings",
  ],
  "AP Manager": [
    "dashboard", "invoices", "approvals", "resolution-center", "analytics",
    "suppliers", "purchase-orders", "master-data", "business-rules", "settings",
  ],
  "AP Specialist": [
    "dashboard", "invoices", "resolution-center", "suppliers",
    "purchase-orders", "master-data",
  ],
  Approver: ["dashboard", "approvals", "invoices"],
  Buyer: ["dashboard", "purchase-orders", "resolution-center", "invoices", "suppliers"],
  Requisitioner: ["dashboard", "purchase-orders", "invoices", "approvals"],
  "MDM Specialist": [
    "dashboard", "suppliers", "master-data", "resolution-center", "invoices",
  ],
};

// ─── Action Access per Role per Module ──────────────────────────────────────
type RoleActionMap = Partial<Record<ModuleKey, string[]>>;
const ROLE_ACTIONS: Record<SystemRole, RoleActionMap> = {
  Admin: {}, // admin bypasses all checks
  "AP Manager": {
    dashboard: ["view"],
    invoices: ["view", "edit", "reopen", "assign", "submit", "export", "add-note", "create"],
    approvals: ["view", "approve", "reject", "delegate", "add-comment"],
    "resolution-center": ["view", "resolve", "force-match", "request-credit", "place-hold", "assign"],
    analytics: ["view"],
    suppliers: ["view", "edit", "view-bank-details", "verify-bank", "verify-tax", "add-contact"],
    "purchase-orders": ["view"],
    "master-data": ["view", "edit"],
    "business-rules": ["view", "create", "edit", "delete", "activate", "test", "view-audit"],
    settings: ["view"],
  },
  "AP Specialist": {
    dashboard: ["view"],
    invoices: ["view", "edit", "submit", "add-note", "create", "export"],
    "resolution-center": ["view", "resolve", "request-credit", "add-note"],
    suppliers: ["view", "add-contact"],
    "purchase-orders": ["view"],
    "master-data": ["view"],
  },
  Approver: {
    dashboard: ["view"],
    approvals: ["view", "approve", "reject", "delegate", "add-comment"],
    invoices: ["view", "add-note"],
  },
  Buyer: {
    dashboard: ["view"],
    "purchase-orders": ["view", "create", "edit"],
    "resolution-center": ["view", "resolve", "add-note"],
    invoices: ["view", "add-note"],
    suppliers: ["view"],
  },
  Requisitioner: {
    dashboard: ["view"],
    "purchase-orders": ["view", "create"],
    invoices: ["view", "add-note"],
    approvals: ["view"],
  },
  "MDM Specialist": {
    dashboard: ["view"],
    suppliers: [
      "view", "add-contact", "view-bank-details", "verify-bank",
      "verify-tax", "request-erp-change",
    ],
    "master-data": ["view", "edit", "create"],
    "resolution-center": ["view", "resolve"],
    invoices: ["view"],
  },
};

// ─── Context Interface ───────────────────────────────────────────────────────
interface RoleImpersonationContextValue {
  currentRole: SystemRole;
  currentUser: MockUser;
  setRole: (role: SystemRole) => void;
  hasModule: (moduleKey: ModuleKey) => boolean;
  hasAction: (moduleKey: ModuleKey, action: string) => boolean;
  canViewRoute: (route: string) => boolean;
  isAdmin: boolean;
  scopeLabel: string;
  erpLabel: string;
}

const RoleImpersonationContext = createContext<RoleImpersonationContextValue | null>(null);

const LS_KEY = "alevate_impersonated_role";
const ALL_ROLES: SystemRole[] = [
  "Admin", "AP Manager", "AP Specialist", "Approver", "Buyer", "Requisitioner", "MDM Specialist",
];

// ─── Provider ────────────────────────────────────────────────────────────────
export function RoleImpersonationProvider({ children }: { children: React.ReactNode }) {
  const [currentRole, setCurrentRole] = useState<SystemRole>(() => {
    const saved = localStorage.getItem(LS_KEY) as SystemRole | null;
    return saved && ALL_ROLES.includes(saved) ? saved : "Admin";
  });

  const setRole = useCallback((role: SystemRole) => {
    localStorage.setItem(LS_KEY, role);
    setCurrentRole(role);
  }, []);

  const isAdmin = currentRole === "Admin";
  const currentUser = MOCK_USERS[currentRole];

  const hasModule = useCallback(
    (moduleKey: ModuleKey): boolean => {
      if (isAdmin) return true;
      return ROLE_MODULES[currentRole]?.includes(moduleKey) ?? false;
    },
    [currentRole, isAdmin]
  );

  const hasAction = useCallback(
    (moduleKey: ModuleKey, action: string): boolean => {
      if (isAdmin) return true;
      return ROLE_ACTIONS[currentRole]?.[moduleKey]?.includes(action) ?? false;
    },
    [currentRole, isAdmin]
  );

  const canViewRoute = useCallback(
    (route: string): boolean => {
      if (isAdmin) return true;
      for (const [prefix, moduleKey] of ROUTE_MODULE_MAP) {
        if (route === prefix || route.startsWith(prefix + "/") || (prefix !== "/" && route.startsWith(prefix))) {
          return hasModule(moduleKey);
        }
      }
      return true;
    },
    [isAdmin, hasModule]
  );

  const scopeLabel = isAdmin
    ? "Global"
    : currentUser.entityScope.join(", ");

  const erpLabel = isAdmin
    ? "All ERPs"
    : currentUser.erpScope.join(", ");

  return (
    <RoleImpersonationContext.Provider
      value={{ currentRole, currentUser, setRole, hasModule, hasAction, canViewRoute, isAdmin, scopeLabel, erpLabel }}
    >
      {children}
    </RoleImpersonationContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────────────────────────────────
export function useRoleImpersonation() {
  const ctx = useContext(RoleImpersonationContext);
  if (!ctx) throw new Error("useRoleImpersonation must be used within RoleImpersonationProvider");
  return ctx;
}

export { ALL_ROLES };
