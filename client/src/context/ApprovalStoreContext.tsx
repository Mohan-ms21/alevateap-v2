import { createContext, useContext, useState, ReactNode } from "react";
import type { ApprovalState, ApprovalTask } from "@/approval/engine";

// ─── Platform users ───────────────────────────────────────────────────────────
const USERS: ApprovalState["platformUsers"] = [
  { id: "mc", name: "Michael Chen",  initials: "MC", active: true, roles: ["Approver", "Cost Center Owner"] },
  { id: "dp", name: "Diane Park",    initials: "DP", active: true, roles: ["Approver"] },
  { id: "tm", name: "Tom Martinez",  initials: "TM", active: true, roles: ["Approver"] },
  { id: "lm", name: "Lisa Miller",   initials: "LM", active: true, roles: ["Approver"] },
  { id: "og", name: "Olivia Garcia", initials: "OG", active: true, roles: ["Approver"] },
  { id: "rk", name: "Robert Kim",    initials: "RK", active: true, roles: ["Approver"] },
  { id: "jk", name: "James Kwon",    initials: "JK", active: true, roles: ["Approver"] },
  { id: "sc", name: "Sarah Chen",    initials: "SC", active: true, roles: ["Approver", "AP Manager"] },
  { id: "lp", name: "Lisa Patel",    initials: "LP", active: true, roles: ["Approver"] },
];

// ─── Documents ────────────────────────────────────────────────────────────────
const DOCS: ApprovalState["documents"] = [
  {
    id: "doc-1002",
    invoiceNumber: "INV-2026-1002",
    vendor: "Apex Facilities Group",
    totalAmount: 42000,
    currency: "USD",
    entity: "US-100",
    docType: "Invoice",
    docDate: "2026-07-01",
    dueDate: "2026-07-31",
    poRef: "PO-1002",
    lines: [
      { id: "l1", lineNumber: 1, description: "HVAC service",       amount: 12000, costCenter: "CC-1000" },
      { id: "l2", lineNumber: 2, description: "Cleaning contract",  amount:  8500, costCenter: "CC-2000" },
      { id: "l3", lineNumber: 3, description: "Signage",            amount: 14500, costCenter: "CC-3000" },
      { id: "l4", lineNumber: 4, description: "Cabling",            amount:  7000, costCenter: "CC-1000" },
    ],
  },
  {
    id: "doc-1003",
    invoiceNumber: "INV-2026-1003",
    vendor: "Apex Facilities Group",
    totalAmount: 133050,
    currency: "USD",
    entity: "US-100",
    docType: "Invoice",
    docDate: "2026-07-01",
    dueDate: "2026-07-31",
    poRef: "PO-1003",
    lines: [
      { id: "l10", lineNumber: 1,  description: "Facilities management – CC-1000", amount: 42100, costCenter: "CC-1000" },
      { id: "l11", lineNumber: 2,  description: "Facilities management – CC-2000", amount: 31400, costCenter: "CC-2000" },
      { id: "l12", lineNumber: 3,  description: "Maintenance reserve",             amount: 25200, costCenter: "CC-1000" },
      { id: "l13", lineNumber: 4,  description: "Site operations – CC-3000",       amount: 19800, costCenter: "CC-3000" },
      { id: "l14", lineNumber: 5,  description: "Admin overhead",                  amount: 14550, costCenter: "CC-4000" },
    ],
  },
  {
    id: "doc-1004",
    invoiceNumber: "INV-2026-1004",
    vendor: "Northwind Maintenance",
    totalAmount: 25000,
    currency: "USD",
    entity: "US-100",
    docType: "Invoice",
    docDate: "2026-07-01",
    dueDate: "2026-07-31",
    poRef: "PO-1004",
    lines: [
      { id: "l20", lineNumber: 1, description: "Repair A", amount: 5000, costCenter: "CC-1000" },
      { id: "l21", lineNumber: 2, description: "Repair B", amount: 5000, costCenter: "CC-1000" },
      { id: "l22", lineNumber: 3, description: "Repair C", amount: 5000, costCenter: "CC-1000" },
      { id: "l23", lineNumber: 4, description: "Repair D", amount: 5000, costCenter: "CC-1000" },
      { id: "l24", lineNumber: 5, description: "Repair E", amount: 5000, costCenter: "CC-1000" },
    ],
  },
  {
    id: "doc-1011",
    invoiceNumber: "INV-2026-1011",
    vendor: "Helix Engineering",
    totalAmount: 88500,
    currency: "USD",
    entity: "DE-200",
    docType: "Invoice",
    docDate: "2026-07-01",
    dueDate: "2026-07-31",
    poRef: "PO-1011",
    lines: [
      { id: "l30", lineNumber: 1, description: "Engineering design – PC-100",  amount: 34000, profitCenter: "PC-100" },
      { id: "l31", lineNumber: 2, description: "Project management – PC-200",  amount: 28000, profitCenter: "PC-200" },
      { id: "l32", lineNumber: 3, description: "Quality assurance – PC-200",   amount: 14500, profitCenter: "PC-200" },
      { id: "l33", lineNumber: 4, description: "Documentation – PC-100",       amount: 12000, profitCenter: "PC-100" },
    ],
  },
  {
    id: "doc-1012",
    invoiceNumber: "INV-2026-1012",
    vendor: "Helix Technology",
    totalAmount: 35000,
    currency: "USD",
    entity: "US-100",
    docType: "Invoice",
    docDate: "2026-07-01",
    dueDate: "2026-07-31",
    poRef: "PO-1012",
    lines: [
      { id: "l40", lineNumber: 1, description: "Software licences",   amount: 15000, glAccount: "GL-6100" },
      { id: "l41", lineNumber: 2, description: "Cloud hosting",        amount:  8000, glAccount: "GL-6200" },
      { id: "l42", lineNumber: 3, description: "Support & maintenance",amount: 12000, glAccount: "GL-6100" },
    ],
  },
  {
    id: "doc-1029",
    invoiceNumber: "INV-2026-1029",
    vendor: "TerraCon Construction",
    totalAmount: 67500,
    currency: "USD",
    entity: "US-100",
    docType: "Invoice",
    docDate: "2026-07-01",
    dueDate: "2026-07-31",
    poRef: "PO-1029",
    lines: [
      { id: "l50", lineNumber: 1, description: "Site preparation", amount: 28000, costCenter: "CC-1000" },
      { id: "l51", lineNumber: 2, description: "Structural work",  amount: 39500, costCenter: "CC-2000" },
    ],
  },
  {
    id: "doc-1030",
    invoiceNumber: "INV-2026-1030",
    vendor: "BuildRight Group",
    totalAmount: 95000,
    currency: "USD",
    entity: "DE-200",
    docType: "Invoice",
    docDate: "2026-07-01",
    dueDate: "2026-07-31",
    poRef: "PO-1030",
    lines: [
      { id: "l60", lineNumber: 1, description: "Factory expansion",      amount: 67000, costCenter: "CC-1000" },
      { id: "l61", lineNumber: 2, description: "Equipment installation", amount: 28000, costCenter: "CC-4000" },
    ],
  },
];

// ─── Tasks for Michael Chen (mc) ─────────────────────────────────────────────
const MC_TASKS: ApprovalTask[] = [
  // 1. Full doc group task — CLAIMED by MC, Level 7/7
  {
    id: "t-1002",
    documentId: "doc-1002",
    scope: "full_document",
    assignedToUserId: "mc",
    isGroupTask: true,
    claimedByUserId: "mc",
    slaLabel: "9d left",
    slaUrgency: "normal",
    ruleName: "Capital equipment multi-level sign-off",
    currentLevel: 7,
    totalLevels: 7,
    chain: [
      { label: "DP", name: "Diane Park",    status: "approved", timestamp: "2026-07-19 16:02" },
      { label: "TM", name: "Tom Martinez",  status: "approved", timestamp: "2026-07-19 16:02" },
      { label: "LM", name: "Lisa Miller",   status: "approved", timestamp: "2026-07-19 16:02" },
      { label: "OG", name: "Olivia Garcia", status: "approved", timestamp: "2026-07-19 16:02" },
      { label: "RK", name: "Robert Kim",    status: "approved", timestamp: "2026-07-19 16:02" },
      { label: "JK", name: "James Kwon",    status: "approved", timestamp: "2026-07-19 16:02" },
      { label: "MC", name: "You",           status: "current" },
    ],
  },

  // 2. Cost Center scope — group task with MC at level 1, Level 2 pending
  {
    id: "t-1003",
    documentId: "doc-1003",
    scope: "cost_center",
    scopeCode: "CC-1000",
    scopeOwnerLabel: "Michael Chen",
    assignedToUserId: "mc",
    isGroupTask: true,
    slaLabel: "9d left",
    slaUrgency: "normal",
    ruleName: "Facilities high-value priority",
    currentLevel: 1,
    totalLevels: 2,
    chain: [
      { label: "MC", name: "You", status: "current" },
      { label: "Level 2", name: "Pending next level", status: "future" },
    ],
    assignedLineIds: ["l10", "l12"],
    scopeAmount: 98700,
  },

  // 3. Cost Center Owner — direct, individual assignment (no group task)
  {
    id: "t-1004",
    documentId: "doc-1004",
    scope: "cost_center",
    scopeCode: "CC-1000",
    scopeOwnerLabel: "Michael Chen",
    assignedToUserId: "mc",
    isGroupTask: false,
    slaLabel: "9d left",
    slaUrgency: "normal",
    ruleName: "Facilities cost center review",
    currentLevel: 1,
    totalLevels: 1,
    chain: [
      { label: "MC", name: "You", status: "current" },
    ],
    assignedLineIds: ["l20", "l21", "l22", "l23", "l24"],
    scopeAmount: 25000,
  },

  // 4. Profit Center scope — group task unclaimed, Level 1/2
  {
    id: "t-1011",
    documentId: "doc-1011",
    scope: "profit_center",
    scopeCode: "PC-200",
    scopeOwnerLabel: "Michael Chen",
    assignedToUserId: "mc",
    isGroupTask: true,
    slaLabel: "9d left",
    slaUrgency: "normal",
    ruleName: "Engineering project split (separate header)",
    currentLevel: 1,
    totalLevels: 2,
    chain: [
      { label: "MC", name: "You", status: "current" },
      { label: "Level 2", name: "Pending next level", status: "future" },
    ],
    assignedLineIds: ["l31", "l32"],
    scopeAmount: 42500,
  },

  // 5. GL Account — group task unclaimed, $15,000 scope
  {
    id: "t-1012a",
    documentId: "doc-1012",
    scope: "gl_account",
    scopeCode: "GL-6100",
    scopeOwnerLabel: "Michael Chen",
    assignedToUserId: "mc",
    isGroupTask: true,
    slaLabel: "9d left",
    slaUrgency: "normal",
    ruleName: "GL account procurement review",
    currentLevel: 1,
    totalLevels: 1,
    chain: [
      { label: "MC", name: "You", status: "current" },
    ],
    assignedLineIds: ["l40", "l42"],
    scopeAmount: 27000,
  },

  // 6. Full doc — group task UNCLAIMED, Level 3/3
  {
    id: "t-1029",
    documentId: "doc-1029",
    scope: "full_document",
    assignedToUserId: "mc",
    isGroupTask: true,
    slaLabel: "9d left",
    slaUrgency: "normal",
    ruleName: "Construction & infrastructure",
    currentLevel: 3,
    totalLevels: 3,
    chain: [
      { label: "DP", name: "Diane Park",    status: "approved", timestamp: "2026-07-19 16:02" },
      { label: "OG", name: "Olivia Garcia", status: "approved", timestamp: "2026-07-19 16:02" },
      { label: "MC", name: "You",           status: "current" },
    ],
  },

  // 7. Full doc — group task UNCLAIMED, Level 3/3
  {
    id: "t-1030",
    documentId: "doc-1030",
    scope: "full_document",
    assignedToUserId: "mc",
    isGroupTask: true,
    slaLabel: "9d left",
    slaUrgency: "normal",
    ruleName: "Construction & infrastructure",
    currentLevel: 3,
    totalLevels: 3,
    chain: [
      { label: "DP", name: "Diane Park",    status: "approved", timestamp: "2026-07-19 16:02" },
      { label: "OG", name: "Olivia Garcia", status: "approved", timestamp: "2026-07-19 16:02" },
      { label: "MC", name: "You",           status: "current" },
    ],
  },
];

// ─── Context ──────────────────────────────────────────────────────────────────
interface ApprovalStore {
  state: ApprovalState;
  claimTask: (taskId: string) => void;
  decideTask: (taskId: string, decision: "approved" | "rejected") => void;
}

const INITIAL_STATE: ApprovalState = {
  currentUserId: "mc",
  platformUsers: USERS,
  documents: DOCS,
  tasks: MC_TASKS,
};

const ApprovalStoreContext = createContext<ApprovalStore | null>(null);

export function ApprovalStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ApprovalState>(INITIAL_STATE);

  const claimTask = (taskId: string) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) =>
        t.id === taskId ? { ...t, claimedByUserId: s.currentUserId } : t,
      ),
    }));
  };

  const decideTask = (taskId: string, decision: "approved" | "rejected") => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.filter((t) => t.id !== taskId || decision === "rejected"),
    }));
    void decision;
  };

  return (
    <ApprovalStoreContext.Provider value={{ state, claimTask, decideTask }}>
      {children}
    </ApprovalStoreContext.Provider>
  );
}

export function useApprovalStore(): ApprovalStore {
  const ctx = useContext(ApprovalStoreContext);
  if (!ctx)
    throw new Error(
      "useApprovalStore must be used inside ApprovalStoreProvider",
    );
  return ctx;
}
