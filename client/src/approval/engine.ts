export interface PlatformUser {
  id: string;
  name: string;
  initials: string;
  active: boolean;
  roles: string[];
}

export interface ApprovalTask {
  id: string;
  invoiceNumber: string;
  vendor: string;
  amount: number;
  currency: string;
  receivedAt: string;
  dueBy: string;
  urgency: "overdue" | "today" | "normal";
  category: "po-backed" | "non-po" | "credit-note";
  confidence?: number;
  assignedTo: string;
  entity: string;
  costCenter: string;
}

export interface ApprovalState {
  platformUsers: PlatformUser[];
  currentUserId: string;
  tasks: ApprovalTask[];
}

export function userById(state: ApprovalState, id: string): PlatformUser | undefined {
  return state.platformUsers.find((u) => u.id === id);
}

export function tasksForUser(state: ApprovalState, userId: string): ApprovalTask[] {
  return state.tasks.filter((t) => t.assignedTo === userId);
}
