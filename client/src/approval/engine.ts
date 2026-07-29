// ─── Core domain types ────────────────────────────────────────────────────────

export type ApprovalScope =
  | "full_document"
  | "cost_center"
  | "gl_account"
  | "project_code";

export type ChainEntryStatus = "approved" | "current" | "pending_group" | "future";

export type AllocationDecisionStatus =
  | "waiting"
  | "pending"
  | "approved"
  | "rejected"
  | "skipped"
  | "invalidated"
  | "superseded"
  | "bypassed"
  | "returned"
  | "unassigned";

export interface PlatformUser {
  id: string;
  name: string;
  initials: string;
  active: boolean;
  roles: string[];
}

export interface ApprovalLine {
  id: string;
  lineNumber: number;
  description: string;
  qty?: number;
  unitPrice?: number;
  amount: number;
  costCenter?: string;
  glAccount?: string;
  projectCode?: string;
}

export interface ApprovalDocument {
  id: string;
  invoiceNumber: string;
  vendor: string;
  totalAmount: number;
  currency: string;
  entity: string;
  docType: "Invoice" | "Credit Note";
  docDate: string;
  dueDate: string;
  poRef?: string;
  lines: ApprovalLine[];
}

// A single node in the approval chain visualization shown in the task card
export interface ChainEntry {
  label: string;        // initials for a user, "Level N" for a future level placeholder
  name: string;        // full name for tooltip
  status: ChainEntryStatus;
  timestamp?: string;   // "2026-07-19 16:02" if already decided
}

// ─── Prototype-specific allocation + chain types ───────────────────────────

export interface ProtoAllocation {
  id: string;
  number: string;          // "1.1", "1.2"
  lineNumber: number;
  lineDescription: string;
  costCenter?: string;
  glAccount?: string;
  amount: number;          // this allocation's amount
  parentLineAmount: number; // full parent line amount
  status: AllocationDecisionStatus;
  approverName?: string;
  rejectionReason?: string;
  timestamp?: string;
}

export interface ProtoAssignment {
  id: string;
  assigneeName: string;
  assigneeInitials: string;
  isGroup?: boolean;
  groupName?: string;
  isRequired?: boolean;
  status: AllocationDecisionStatus;
  costCenter?: string;
  glAccount?: string;
  allocCount?: number;
  allocAmount?: number;
  rejectionReason?: string;
  timestamp?: string;
}

export interface ProtoApprovalLevel {
  level: number;
  label?: string;
  status: "approved" | "active" | "waiting" | "skipped" | "bypassed";
  assignments: ProtoAssignment[];
  manuallyAdded?: boolean;
}

export interface ApprovalTask {
  id: string;
  documentId: string;

  // Scope
  scope: ApprovalScope;
  scopeCode?: string;     // "CC-1000", "GL-4100", "PC-200" etc.
  scopeOwnerLabel?: string; // "Michael Chen" — whose scope this is

  // Assignment
  assignedToUserId: string;
  isGroupTask: boolean;
  groupName?: string;       // name of the group for group tasks
  claimedByUserId?: string; // set when a group member claims it

  // SLA
  slaLabel: string;         // "9d left", "2d overdue"
  slaUrgency: "normal" | "warning" | "overdue";

  // Rule / level progress
  ruleName: string;
  currentLevel: number;
  totalLevels: number;

  // Approval chain visualization (left to right in the card)
  chain: ChainEntry[];

  // Lines this task covers (undefined = all lines)
  assignedLineIds?: string[];
  scopeAmount?: number;     // sum of assigned lines

  // ── Prototype-only extension fields ──────────────────────────────────────
  // Allocations assigned to the current approver (sub-line splits)
  protoAllocations?: ProtoAllocation[];
  // Full chain level visualization
  protoLevels?: ProtoApprovalLevel[];
}

export interface ApprovalState {
  platformUsers: PlatformUser[];
  currentUserId: string;
  documents: ApprovalDocument[];
  tasks: ApprovalTask[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function userById(
  state: ApprovalState,
  id: string,
): PlatformUser | undefined {
  return state.platformUsers.find((u) => u.id === id);
}

export function documentById(
  state: ApprovalState,
  id: string,
): ApprovalDocument | undefined {
  return state.documents.find((d) => d.id === id);
}

export function tasksForUser(
  state: ApprovalState,
  userId: string,
): ApprovalTask[] {
  return state.tasks.filter((t) => t.assignedToUserId === userId);
}

export function scopeLabel(task: ApprovalTask): string {
  switch (task.scope) {
    case "full_document":
      return "Full doc";
    case "cost_center":
      return "Cost Center";
    case "gl_account":
      return "GL Account";
    case "project_code":
      return "Project Code";
  }
}

export function assignmentPillLabel(task: ApprovalTask): string {
  switch (task.scope) {
    case "full_document":
      return "Full Document Approval";
    case "cost_center":
      return `Cost Center Owner · ${task.scopeCode}`;
    case "gl_account":
      return `GL Account Owner · ${task.scopeCode}`;
    case "project_code":
      return `Project Code (WBS) · ${task.scopeCode}`;
  }
}
