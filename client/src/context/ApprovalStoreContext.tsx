import { createContext, useContext, useState, ReactNode } from "react";
import type { ApprovalState, ApprovalTask, ProtoAllocation, ProtoApprovalLevel } from "@/approval/engine";

// ─── Platform users ───────────────────────────────────────────────────────────
const USERS: ApprovalState["platformUsers"] = [
  { id: "mc", name: "Michael Chen",   initials: "MC", active: true, roles: ["Approver", "Cost Center Owner"] },
  { id: "dp", name: "Diane Park",     initials: "DP", active: true, roles: ["Approver"] },
  { id: "tm", name: "Tom Martinez",   initials: "TM", active: true, roles: ["Approver"] },
  { id: "lm", name: "Lisa Miller",    initials: "LM", active: true, roles: ["Approver"] },
  { id: "og", name: "Olivia Garcia",  initials: "OG", active: true, roles: ["Approver"] },
  { id: "rk", name: "Robert Kim",     initials: "RK", active: true, roles: ["Approver"] },
  { id: "jk", name: "James Kwon",     initials: "JK", active: true, roles: ["Approver"] },
  { id: "sc", name: "Sarah Chen",     initials: "SC", active: true, roles: ["Approver", "AP Manager"] },
  { id: "lp", name: "Lisa Patel",     initials: "LP", active: true, roles: ["Approver"] },
  { id: "lw", name: "Lisa Wang",      initials: "LW", active: true, roles: ["Approver", "Cost Center Owner"] },
  { id: "jm", name: "Jennifer Martinez", initials: "JM", active: true, roles: ["Approver", "Finance Director"] },
];

// ─── Existing documents (unchanged) ──────────────────────────────────────────
const EXISTING_DOCS: ApprovalState["documents"] = [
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
      { id: "l1", lineNumber: 1, description: "HVAC preventive maintenance – Q3 service visit",  qty: 1,  unitPrice: 12000, amount: 12000, costCenter: "CC-1000" },
      { id: "l2", lineNumber: 2, description: "Commercial cleaning contract – 4 weeks",          qty: 4,  unitPrice:  2125, amount:  8500, costCenter: "CC-2000" },
      { id: "l3", lineNumber: 3, description: "Exterior signage fabrication & installation",     qty: 1,  unitPrice: 14500, amount: 14500, costCenter: "CC-3000" },
      { id: "l4", lineNumber: 4, description: "Structured cabling – Cat6A, 48-port patch panel", qty: 1,  unitPrice:  7000, amount:  7000, costCenter: "CC-1000" },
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
      { id: "l10", lineNumber: 1, description: "Integrated facilities management – North Campus",   qty: 1, unitPrice: 42100, amount: 42100, costCenter: "CC-1000" },
      { id: "l11", lineNumber: 2, description: "Integrated facilities management – South Campus",   qty: 1, unitPrice: 31400, amount: 31400, costCenter: "CC-2000" },
      { id: "l12", lineNumber: 3, description: "Planned maintenance reserve – Q3/Q4",               qty: 1, unitPrice: 25200, amount: 25200, costCenter: "CC-1000" },
      { id: "l13", lineNumber: 4, description: "Site operations & security staffing",               qty: 3, unitPrice:  6600, amount: 19800, costCenter: "CC-3000" },
      { id: "l14", lineNumber: 5, description: "Contract administration & reporting fee",           qty: 1, unitPrice: 14550, amount: 14550, costCenter: "CC-4000" },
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
      { id: "l20", lineNumber: 1, description: "Emergency roof repair – Building A",           qty: 1, unitPrice: 5000, amount: 5000, costCenter: "CC-1000" },
      { id: "l21", lineNumber: 2, description: "Plumbing repair & pipe replacement",           qty: 1, unitPrice: 5000, amount: 5000, costCenter: "CC-1000" },
      { id: "l22", lineNumber: 3, description: "Electrical fault rectification – 3rd floor",  qty: 1, unitPrice: 5000, amount: 5000, costCenter: "CC-1000" },
      { id: "l23", lineNumber: 4, description: "HVAC compressor unit replacement",             qty: 1, unitPrice: 5000, amount: 5000, costCenter: "CC-1000" },
      { id: "l24", lineNumber: 5, description: "Fire suppression system inspection & repair",  qty: 1, unitPrice: 5000, amount: 5000, costCenter: "CC-1000" },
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
      { id: "l30", lineNumber: 1, description: "Structural engineering design & drawings",    qty: 1,   unitPrice: 34000, amount: 34000, projectCode: "WBS-100" },
      { id: "l31", lineNumber: 2, description: "Project management – 14 weeks",               qty: 14,  unitPrice:  2000, amount: 28000, projectCode: "WBS-200" },
      { id: "l32", lineNumber: 3, description: "Quality assurance & testing services",        qty: 1,   unitPrice: 14500, amount: 14500, projectCode: "WBS-200" },
      { id: "l33", lineNumber: 4, description: "Technical documentation & handover pack",     qty: 1,   unitPrice: 12000, amount: 12000, projectCode: "WBS-100" },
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
      { id: "l40", lineNumber: 1, description: "Enterprise software licence – 12 months",     qty: 1,  unitPrice: 15000, amount: 15000, glAccount: "GL-6100" },
      { id: "l41", lineNumber: 2, description: "Cloud infrastructure hosting – annual plan",  qty: 12, unitPrice:   667, amount:  8000, glAccount: "GL-6200" },
      { id: "l42", lineNumber: 3, description: "Technical support & maintenance contract",    qty: 1,  unitPrice: 12000, amount: 12000, glAccount: "GL-6100" },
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
      { id: "l50", lineNumber: 1, description: "Site preparation & earthworks",         qty: 1, unitPrice: 28000, amount: 28000, costCenter: "CC-1000" },
      { id: "l51", lineNumber: 2, description: "Structural steelwork & concrete works", qty: 1, unitPrice: 39500, amount: 39500, costCenter: "CC-2000" },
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
      { id: "l60", lineNumber: 1, description: "Factory hall extension – phase 2 construction",  qty: 1, unitPrice: 67000, amount: 67000, costCenter: "CC-1000" },
      { id: "l61", lineNumber: 2, description: "Production line equipment installation",         qty: 1, unitPrice: 28000, amount: 28000, costCenter: "CC-4000" },
    ],
  },
];

// ─── Prototype scenario documents (INV-APP-001 to INV-APP-012) ───────────────
const PROTO_DOCS: ApprovalState["documents"] = [
  // A001: Full document approval, 2 levels
  {
    id: "doc-app-001",
    invoiceNumber: "INV-APP-001",
    vendor: "Meridian Software Partners",
    totalAmount: 28500,
    currency: "USD",
    entity: "US-100",
    docType: "Invoice",
    docDate: "2026-07-10",
    dueDate: "2026-08-09",
    poRef: "PO-APP-001",
    lines: [
      { id: "a001-l1", lineNumber: 1, description: "Enterprise platform licence – 12 months",      qty: 1, unitPrice: 15000, amount: 15000, glAccount: "GL-6100" },
      { id: "a001-l2", lineNumber: 2, description: "Professional services – implementation, 5 days", qty: 5, unitPrice:  1700, amount:  8500, glAccount: "GL-6200" },
      { id: "a001-l3", lineNumber: 3, description: "User training & onboarding workshop",           qty: 2, unitPrice:  2500, amount:  5000, glAccount: "GL-6300" },
    ],
  },

  // A002: Allocation split – Michael CC-1000 + Lisa Wang CC-2000
  {
    id: "doc-app-002",
    invoiceNumber: "INV-APP-002",
    vendor: "Cascade Solutions Inc.",
    totalAmount: 15000,
    currency: "USD",
    entity: "US-100",
    docType: "Invoice",
    docDate: "2026-07-11",
    dueDate: "2026-08-10",
    poRef: "PO-APP-002",
    lines: [
      { id: "a002-l1", lineNumber: 1, description: "Ergonomic workstation package – 20 units",  qty: 20, unitPrice:  500, amount: 10000, costCenter: "CC-1000" },
      { id: "a002-l2", lineNumber: 2, description: "IT peripherals – keyboards, mice, headsets", qty: 50, unitPrice:  100, amount:  5000, costCenter: "CC-1000" },
    ],
  },

  // A003: Mixed decision demo – 4 pending allocations
  {
    id: "doc-app-003",
    invoiceNumber: "INV-APP-003",
    vendor: "Titan Manufacturing Co.",
    totalAmount: 17000,
    currency: "USD",
    entity: "US-100",
    docType: "Invoice",
    docDate: "2026-07-12",
    dueDate: "2026-08-11",
    poRef: "PO-APP-003",
    lines: [
      { id: "a003-l1", lineNumber: 1, description: "Stainless steel sheet stock – 2mm grade 304",  qty: 200, unitPrice:  40, amount:  8000, costCenter: "CC-1000" },
      { id: "a003-l2", lineNumber: 2, description: "Precision machined components – batch 47",    qty:  90, unitPrice: 100, amount:  9000, costCenter: "CC-2000" },
    ],
  },

  // A004: Partially approved – 1 approved + 1 pending
  {
    id: "doc-app-004",
    invoiceNumber: "INV-APP-004",
    vendor: "Aether Systems Ltd.",
    totalAmount: 9500,
    currency: "USD",
    entity: "US-100",
    docType: "Invoice",
    docDate: "2026-07-13",
    dueDate: "2026-08-12",
    poRef: "PO-APP-004",
    lines: [
      { id: "a004-l1", lineNumber: 1, description: "Systems integration & API development – 5 days", qty: 5, unitPrice: 1900, amount: 9500, costCenter: "CC-1000" },
    ],
  },

  // A005: Allocation rejection – 1 approved + 1 rejected (completed state)
  {
    id: "doc-app-005",
    invoiceNumber: "INV-APP-005",
    vendor: "Pacific Rim Imports",
    totalAmount: 13000,
    currency: "USD",
    entity: "US-100",
    docType: "Invoice",
    docDate: "2026-07-14",
    dueDate: "2026-08-13",
    poRef: "PO-APP-005",
    lines: [
      { id: "a005-l1", lineNumber: 1, description: "Ocean freight – FCL container, origin to port",  qty: 2, unitPrice: 4000, amount:  8000, costCenter: "CC-1000" },
      { id: "a005-l2", lineNumber: 2, description: "Customs clearance, duties & port handling",      qty: 1, unitPrice: 5000, amount:  5000, costCenter: "CC-3000" },
    ],
  },

  // A006: Add Approver demo – 4 levels, Michael at Level 2
  {
    id: "doc-app-006",
    invoiceNumber: "INV-APP-006",
    vendor: "Global Dynamics Corp.",
    totalAmount: 45000,
    currency: "USD",
    entity: "DE-200",
    docType: "Invoice",
    docDate: "2026-07-15",
    dueDate: "2026-08-14",
    poRef: "PO-APP-006",
    lines: [
      { id: "a006-l1", lineNumber: 1, description: "Strategy consulting – Q3 engagement, 10 days",  qty: 10, unitPrice: 2500, amount: 25000, costCenter: "CC-1000" },
      { id: "a006-l2", lineNumber: 2, description: "Project management & coordination fee",          qty:  6, unitPrice: 2000, amount: 12000, costCenter: "CC-2000" },
      { id: "a006-l3", lineNumber: 3, description: "Travel, subsistence & out-of-pocket expenses",  qty:  1, unitPrice: 8000, amount:  8000, costCenter: "CC-3000" },
    ],
  },

  // A007: Skip approval demo – Finance Controllers group required at Level 2
  {
    id: "doc-app-007",
    invoiceNumber: "INV-APP-007",
    vendor: "Apex Logistics Partners",
    totalAmount: 22500,
    currency: "USD",
    entity: "US-100",
    docType: "Invoice",
    docDate: "2026-07-16",
    dueDate: "2026-08-15",
    poRef: "PO-APP-007",
    lines: [
      { id: "a007-l1", lineNumber: 1, description: "Air freight forwarding – express, 2,500 kg",  qty: 2500, unitPrice:  5, amount: 12500, costCenter: "CC-1000" },
      { id: "a007-l2", lineNumber: 2, description: "Bonded warehousing & pick-and-pack – 4 weeks", qty:    4, unitPrice: 2500, amount: 10000, costCenter: "CC-2000" },
    ],
  },

  // A008: Bypass without rejection – 4 levels, bypass pending/waiting
  {
    id: "doc-app-008",
    invoiceNumber: "INV-APP-008",
    vendor: "Sterling Industrial Ltd.",
    totalAmount: 55000,
    currency: "USD",
    entity: "US-100",
    docType: "Invoice",
    docDate: "2026-07-17",
    dueDate: "2026-08-16",
    poRef: "PO-APP-008",
    lines: [
      { id: "a008-l1", lineNumber: 1, description: "CNC milling centre – model SR-7, incl. tooling",  qty: 1, unitPrice: 35000, amount: 35000, costCenter: "CC-1000" },
      { id: "a008-l2", lineNumber: 2, description: "On-site installation, commissioning & operator training", qty: 1, unitPrice: 20000, amount: 20000, costCenter: "CC-2000" },
    ],
  },

  // A009: Bypass after rejection – Level 2 has 1 approved + 1 rejected
  {
    id: "doc-app-009",
    invoiceNumber: "INV-APP-009",
    vendor: "Northern Star Supplies",
    totalAmount: 38000,
    currency: "USD",
    entity: "US-100",
    docType: "Invoice",
    docDate: "2026-07-18",
    dueDate: "2026-08-17",
    poRef: "PO-APP-009",
    lines: [
      { id: "a009-l1", lineNumber: 1, description: "High-density polyethylene resin – 11 tonnes",  qty: 11, unitPrice: 2000, amount: 22000, costCenter: "CC-1000" },
      { id: "a009-l2", lineNumber: 2, description: "Aluminium alloy billet stock – 8 tonnes",      qty:  8, unitPrice: 2000, amount: 16000, costCenter: "CC-2000" },
    ],
  },

  // A010: User Group assignment – Procurement Leads, unclaimed
  {
    id: "doc-app-010",
    invoiceNumber: "INV-APP-010",
    vendor: "BlueWave Technologies",
    totalAmount: 19500,
    currency: "USD",
    entity: "US-100",
    docType: "Invoice",
    docDate: "2026-07-19",
    dueDate: "2026-08-18",
    poRef: "PO-APP-010",
    lines: [
      { id: "a010-l1", lineNumber: 1, description: "Managed network switch stack – 48-port, 10GbE uplinks",  qty:  3, unitPrice: 4000, amount: 12000, glAccount: "GL-6100" },
      { id: "a010-l2", lineNumber: 2, description: "Next-generation firewall appliance – 3-year licence",    qty:  1, unitPrice: 7500, amount:  7500, glAccount: "GL-6200" },
    ],
  },

  // A011: Invalidated allocation + replacement
  {
    id: "doc-app-011",
    invoiceNumber: "INV-APP-011",
    vendor: "Spectrum Consulting Group",
    totalAmount: 11000,
    currency: "USD",
    entity: "US-100",
    docType: "Invoice",
    docDate: "2026-07-20",
    dueDate: "2026-08-19",
    poRef: "PO-APP-011",
    lines: [
      { id: "a011-l1", lineNumber: 1, description: "Strategic advisory – market entry assessment, 5.5 days", qty: 5.5, unitPrice: 2000, amount: 11000, costCenter: "CC-1000" },
    ],
  },

  // A012: Various terminal statuses (no Cancelled)
  {
    id: "doc-app-012",
    invoiceNumber: "INV-APP-012",
    vendor: "Cobalt Energy Solutions",
    totalAmount: 25000,
    currency: "USD",
    entity: "DE-200",
    docType: "Invoice",
    docDate: "2026-07-21",
    dueDate: "2026-08-20",
    poRef: "PO-APP-012",
    lines: [
      { id: "a012-l1", lineNumber: 1, description: "ISO 50001 energy audit & gap analysis",           qty: 1, unitPrice: 15000, amount: 15000, costCenter: "CC-1000" },
      { id: "a012-l2", lineNumber: 2, description: "Annual sustainability & ESG disclosure report",   qty: 1, unitPrice: 10000, amount: 10000, costCenter: "CC-2000" },
    ],
  },
];

// ─── Existing tasks for Michael Chen (mc) ────────────────────────────────────
const EXISTING_MC_TASKS: ApprovalTask[] = [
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
    protoLevels: [
      { level: 1, status: "approved", assignments: [{ id: "e1002-l1", assigneeName: "Diane Park",    assigneeInitials: "DP", status: "approved", timestamp: "2026-07-14 09:10" }] },
      { level: 2, status: "approved", assignments: [
          { id: "e1002-l2a", assigneeName: "Tom Martinez",  assigneeInitials: "TM", status: "approved", timestamp: "2026-07-15 11:30" },
          { id: "e1002-l2b", assigneeName: "Lisa Miller",   assigneeInitials: "LM", status: "pending" },
        ] },
      { level: 3, status: "approved", assignments: [{ id: "e1002-l3", assigneeName: "Olivia Garcia", assigneeInitials: "OG", status: "approved", timestamp: "2026-07-16 14:05" }] },
      { level: 4, status: "approved", assignments: [{ id: "e1002-l4", assigneeName: "Robert Kim",    assigneeInitials: "RK", status: "approved", timestamp: "2026-07-17 10:20" }] },
      { level: 5, status: "approved", assignments: [
          { id: "e1002-l5a", assigneeName: "James Kwon",    assigneeInitials: "JK", status: "approved", timestamp: "2026-07-18 15:45" },
          { id: "e1002-l5b", assigneeName: "Diane Park",    assigneeInitials: "DP", status: "pending" },
        ] },
      { level: 6, status: "approved", assignments: [{ id: "e1002-l6", assigneeName: "Tom Martinez",  assigneeInitials: "TM", status: "approved", timestamp: "2026-07-19 16:02" }] },
      { level: 7, status: "active",   assignments: [
          { id: "e1002-l7a", assigneeName: "Michael Chen",  assigneeInitials: "MC", status: "pending", isRequired: true },
          { id: "e1002-l7b", assigneeName: "Finance Manager", assigneeInitials: "FM", status: "pending", isRequired: false },
        ] },
    ] as ProtoApprovalLevel[],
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
    protoLevels: [
      { level: 1, status: "active",   assignments: [{ id: "e1003-l1", assigneeName: "Michael Chen",     assigneeInitials: "MC", status: "pending", isRequired: true }] },
      { level: 2, status: "waiting",  assignments: [{ id: "e1003-l2", assigneeName: "Jennifer Martinez", assigneeInitials: "JM", status: "waiting", isRequired: true }] },
    ] as ProtoApprovalLevel[],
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
    protoLevels: [
      { level: 1, status: "active", assignments: [{ id: "e1004-l1", assigneeName: "Michael Chen", assigneeInitials: "MC", status: "pending", isRequired: true }] },
    ] as ProtoApprovalLevel[],
    assignedLineIds: ["l20", "l21", "l22", "l23", "l24"],
    scopeAmount: 25000,
  },

  // 4. Profit Center scope — group task unclaimed, Level 1/2
  {
    id: "t-1011",
    documentId: "doc-1011",
    scope: "project_code",
    scopeCode: "WBS-200",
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
    protoLevels: [
      { level: 1, status: "active",  assignments: [{ id: "e1011-l1", assigneeName: "Michael Chen",  assigneeInitials: "MC", status: "pending", isRequired: true }] },
      { level: 2, status: "waiting", assignments: [{ id: "e1011-l2", assigneeName: "Robert Kim",    assigneeInitials: "RK", status: "waiting", isRequired: true }] },
    ] as ProtoApprovalLevel[],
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
    protoLevels: [
      { level: 1, status: "active", assignments: [{ id: "e1012a-l1", assigneeName: "Michael Chen", assigneeInitials: "MC", status: "pending", isRequired: true }] },
    ] as ProtoApprovalLevel[],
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
    protoLevels: [
      { level: 1, status: "approved", assignments: [
          { id: "e1029-l1a", assigneeName: "Diane Park",    assigneeInitials: "DP", status: "approved", timestamp: "2026-07-19 09:15" },
          { id: "e1029-l1b", assigneeName: "Tom Martinez",  assigneeInitials: "TM", status: "pending" },
        ] },
      { level: 2, status: "approved", assignments: [{ id: "e1029-l2", assigneeName: "Olivia Garcia", assigneeInitials: "OG", status: "approved", timestamp: "2026-07-19 14:30" }] },
      { level: 3, status: "active",   assignments: [
          { id: "e1029-l3a", assigneeName: "Michael Chen",  assigneeInitials: "MC", status: "pending", isRequired: true },
          { id: "e1029-l3b", assigneeName: "Robert Kim",    assigneeInitials: "RK", status: "pending", isRequired: true },
        ] },
    ] as ProtoApprovalLevel[],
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
    protoLevels: [
      { level: 1, status: "approved", assignments: [
          { id: "e1030-l1a", assigneeName: "Diane Park",    assigneeInitials: "DP", status: "approved", timestamp: "2026-07-19 09:20" },
          { id: "e1030-l1b", assigneeName: "Lisa Miller",   assigneeInitials: "LM", status: "pending" },
        ] },
      { level: 2, status: "approved", assignments: [
          { id: "e1030-l2a", assigneeName: "Olivia Garcia", assigneeInitials: "OG", status: "approved", timestamp: "2026-07-19 14:45" },
          { id: "e1030-l2b", assigneeName: "James Kwon",    assigneeInitials: "JK", status: "pending" },
        ] },
      { level: 3, status: "active",   assignments: [
          { id: "e1030-l3a", assigneeName: "Michael Chen",  assigneeInitials: "MC", status: "pending", isRequired: true },
          { id: "e1030-l3b", assigneeName: "Finance Manager", assigneeInitials: "FM", status: "pending", isRequired: true },
        ] },
    ] as ProtoApprovalLevel[],
  },
];

// ─── Prototype scenario tasks (INV-APP-001 to INV-APP-012) ───────────────────
const PROTO_MC_TASKS: ApprovalTask[] = [
  // A001: Full document approval, 2 levels, direct assignment
  {
    id: "t-app-001",
    documentId: "doc-app-001",
    scope: "full_document",
    assignedToUserId: "mc",
    isGroupTask: false,
    slaLabel: "12d left",
    slaUrgency: "normal",
    ruleName: "Standard software invoice review",
    currentLevel: 1,
    totalLevels: 2,
    chain: [
      { label: "MC", name: "You", status: "current" },
      { label: "Level 2", name: "Finance Director", status: "future" },
    ],
    protoLevels: [
      {
        level: 1,
        status: "active",
        assignments: [
          { id: "a001-asgn-1", assigneeName: "Michael Chen", assigneeInitials: "MC", status: "pending", isRequired: true },
        ],
      },
      {
        level: 2,
        status: "waiting",
        assignments: [
          { id: "a001-asgn-2", assigneeName: "Jennifer Martinez", assigneeInitials: "JM", status: "waiting", isRequired: true },
        ],
      },
    ],
  },

  // A002: Allocation split – Michael CC-1000 + Lisa Wang CC-2000 at Level 1
  {
    id: "t-app-002",
    documentId: "doc-app-002",
    scope: "cost_center",
    scopeCode: "CC-1000",
    scopeOwnerLabel: "Michael Chen",
    assignedToUserId: "mc",
    isGroupTask: false,
    slaLabel: "10d left",
    slaUrgency: "normal",
    ruleName: "Cost center allocation split review",
    currentLevel: 1,
    totalLevels: 2,
    chain: [
      { label: "MC", name: "You (CC-1000)", status: "current" },
      { label: "LW", name: "Lisa Wang (CC-2000)", status: "pending_group" },
      { label: "Level 2", name: "Finance Director", status: "future" },
    ],
    scopeAmount: 11000,
    protoAllocations: [
      {
        id: "a002-alloc-1",
        number: "1.1",
        lineNumber: 1,
        lineDescription: "Office equipment batch",
        costCenter: "CC-1000",
        amount: 6000,
        parentLineAmount: 10000,
        status: "pending",
        approverName: "Michael Chen",
      },
      {
        id: "a002-alloc-2",
        number: "2.1",
        lineNumber: 2,
        lineDescription: "IT peripherals",
        costCenter: "CC-1000",
        amount: 5000,
        parentLineAmount: 5000,
        status: "pending",
        approverName: "Michael Chen",
      },
    ] as ProtoAllocation[],
    protoLevels: [
      {
        level: 1,
        status: "active",
        assignments: [
          { id: "a002-asgn-1", assigneeName: "Michael Chen", assigneeInitials: "MC", costCenter: "CC-1000", allocCount: 2, allocAmount: 11000, status: "pending" },
          { id: "a002-asgn-2", assigneeName: "Lisa Wang",    assigneeInitials: "LW", costCenter: "CC-2000", allocCount: 1, allocAmount: 4000,  status: "pending" },
        ],
      },
      {
        level: 2,
        status: "waiting",
        assignments: [
          { id: "a002-asgn-3", assigneeName: "Jennifer Martinez", assigneeInitials: "JM", status: "waiting" },
        ],
      },
    ] as ProtoApprovalLevel[],
  },

  // A003: Mixed decision demo – 4 pending allocations
  {
    id: "t-app-003",
    documentId: "doc-app-003",
    scope: "cost_center",
    scopeCode: "CC-1000",
    scopeOwnerLabel: "Michael Chen",
    assignedToUserId: "mc",
    isGroupTask: false,
    slaLabel: "8d left",
    slaUrgency: "normal",
    ruleName: "Multi-allocation cost center review",
    currentLevel: 1,
    totalLevels: 1,
    chain: [
      { label: "MC", name: "You", status: "current" },
    ],
    scopeAmount: 17000,
    protoAllocations: [
      {
        id: "a003-alloc-1",
        number: "1.1",
        lineNumber: 1,
        lineDescription: "Production materials A",
        costCenter: "CC-1000",
        amount: 5000,
        parentLineAmount: 8000,
        status: "pending",
        approverName: "Michael Chen",
      },
      {
        id: "a003-alloc-2",
        number: "1.2",
        lineNumber: 1,
        lineDescription: "Production materials A",
        costCenter: "CC-2000",
        amount: 3000,
        parentLineAmount: 8000,
        status: "pending",
        approverName: "Michael Chen",
      },
      {
        id: "a003-alloc-3",
        number: "2.1",
        lineNumber: 2,
        lineDescription: "Production materials B",
        costCenter: "CC-1000",
        amount: 7000,
        parentLineAmount: 9000,
        status: "pending",
        approverName: "Michael Chen",
      },
      {
        id: "a003-alloc-4",
        number: "2.2",
        lineNumber: 2,
        lineDescription: "Production materials B",
        costCenter: "CC-3000",
        amount: 2000,
        parentLineAmount: 9000,
        status: "pending",
        approverName: "Michael Chen",
      },
    ] as ProtoAllocation[],
    protoLevels: [
      {
        level: 1,
        status: "active",
        assignments: [
          { id: "a003-asgn-1", assigneeName: "Michael Chen", assigneeInitials: "MC", status: "pending", allocCount: 4, allocAmount: 17000 },
        ],
      },
    ] as ProtoApprovalLevel[],
  },

  // A004: Partially approved – 1 approved alloc + 1 pending alloc
  {
    id: "t-app-004",
    documentId: "doc-app-004",
    scope: "cost_center",
    scopeCode: "CC-1000",
    scopeOwnerLabel: "Michael Chen",
    assignedToUserId: "mc",
    isGroupTask: false,
    slaLabel: "7d left",
    slaUrgency: "normal",
    ruleName: "Systems integration review",
    currentLevel: 1,
    totalLevels: 2,
    chain: [
      { label: "MC", name: "You", status: "current" },
      { label: "Level 2", name: "Finance Director", status: "future" },
    ],
    scopeAmount: 9500,
    protoAllocations: [
      {
        id: "a004-alloc-1",
        number: "1.1",
        lineNumber: 1,
        lineDescription: "Systems integration work",
        costCenter: "CC-1000",
        amount: 6000,
        parentLineAmount: 9500,
        status: "approved",
        approverName: "Michael Chen",
        timestamp: "2026-07-20 09:15",
      },
      {
        id: "a004-alloc-2",
        number: "1.2",
        lineNumber: 1,
        lineDescription: "Systems integration work",
        costCenter: "CC-2000",
        amount: 3500,
        parentLineAmount: 9500,
        status: "pending",
        approverName: "Michael Chen",
      },
    ] as ProtoAllocation[],
    protoLevels: [
      {
        level: 1,
        status: "active",
        assignments: [
          { id: "a004-asgn-1", assigneeName: "Michael Chen", assigneeInitials: "MC", status: "pending", allocCount: 2, allocAmount: 9500 },
        ],
      },
      {
        level: 2,
        status: "waiting",
        assignments: [
          { id: "a004-asgn-2", assigneeName: "Jennifer Martinez", assigneeInitials: "JM", status: "waiting" },
        ],
      },
    ] as ProtoApprovalLevel[],
  },

  // A005: Completed state – 1 approved + 1 rejected allocation
  {
    id: "t-app-005",
    documentId: "doc-app-005",
    scope: "cost_center",
    scopeCode: "CC-1000",
    scopeOwnerLabel: "Michael Chen",
    assignedToUserId: "mc",
    isGroupTask: false,
    slaLabel: "5d left",
    slaUrgency: "normal",
    ruleName: "Import and customs review",
    currentLevel: 1,
    totalLevels: 1,
    chain: [
      { label: "MC", name: "You", status: "current" },
    ],
    scopeAmount: 13000,
    protoAllocations: [
      {
        id: "a005-alloc-1",
        number: "1.1",
        lineNumber: 1,
        lineDescription: "Import freight charges",
        costCenter: "CC-1000",
        amount: 8000,
        parentLineAmount: 8000,
        status: "approved",
        approverName: "Michael Chen",
        timestamp: "2026-07-22 11:30",
      },
      {
        id: "a005-alloc-2",
        number: "2.1",
        lineNumber: 2,
        lineDescription: "Customs & handling fees",
        costCenter: "CC-3000",
        amount: 5000,
        parentLineAmount: 5000,
        status: "rejected",
        approverName: "Michael Chen",
        rejectionReason: "Exceeds CC-3000 quarterly budget by $1,200. Please re-code to CC-4000 and resubmit.",
        timestamp: "2026-07-22 11:32",
      },
    ] as ProtoAllocation[],
    protoLevels: [
      {
        level: 1,
        status: "active",
        assignments: [
          { id: "a005-asgn-1", assigneeName: "Michael Chen", assigneeInitials: "MC", status: "pending", allocCount: 2, allocAmount: 13000 },
        ],
      },
    ] as ProtoApprovalLevel[],
  },

  // A006: Add Approver demo – 4 levels, Michael at Level 2
  {
    id: "t-app-006",
    documentId: "doc-app-006",
    scope: "full_document",
    assignedToUserId: "mc",
    isGroupTask: false,
    slaLabel: "6d left",
    slaUrgency: "normal",
    ruleName: "High-value consulting engagement",
    currentLevel: 2,
    totalLevels: 4,
    chain: [
      { label: "SC", name: "Sarah Chen", status: "approved", timestamp: "2026-07-18 10:00" },
      { label: "MC", name: "You", status: "current" },
      { label: "Level 3", name: "Finance Controllers", status: "future" },
      { label: "Level 4", name: "CFO", status: "future" },
    ],
    protoLevels: [
      {
        level: 1,
        status: "approved",
        assignments: [
          { id: "a006-asgn-1a", assigneeName: "Sarah Chen",   assigneeInitials: "SC", status: "approved", timestamp: "2026-07-18 10:00" },
          { id: "a006-asgn-1b", assigneeName: "Diane Park",   assigneeInitials: "DP", status: "pending" },
        ],
      },
      {
        level: 2,
        status: "active",
        assignments: [
          { id: "a006-asgn-2a", assigneeName: "Michael Chen", assigneeInitials: "MC", status: "pending", isRequired: true },
          { id: "a006-asgn-2b", assigneeName: "Tom Martinez", assigneeInitials: "TM", status: "pending", isRequired: false },
        ],
      },
      {
        level: 3,
        status: "waiting",
        assignments: [
          { id: "a006-asgn-3", assigneeName: "Finance Controllers", assigneeInitials: "FC", isGroup: true, groupName: "Finance Controllers", status: "waiting", isRequired: true },
        ],
      },
      {
        level: 4,
        status: "waiting",
        assignments: [
          { id: "a006-asgn-4", assigneeName: "Robert Kim (CFO)", assigneeInitials: "RK", status: "waiting", isRequired: true },
        ],
      },
    ] as ProtoApprovalLevel[],
  },

  // A007: Skip approval demo – Finance Controllers at Level 2 (Required)
  {
    id: "t-app-007",
    documentId: "doc-app-007",
    scope: "full_document",
    assignedToUserId: "mc",
    isGroupTask: false,
    slaLabel: "4d left",
    slaUrgency: "warning",
    ruleName: "Logistics partner review",
    currentLevel: 1,
    totalLevels: 2,
    chain: [
      { label: "MC", name: "You", status: "current" },
      { label: "FC", name: "Finance Controllers (Required)", status: "future" },
    ],
    protoLevels: [
      {
        level: 1,
        status: "active",
        assignments: [
          { id: "a007-asgn-1", assigneeName: "Michael Chen", assigneeInitials: "MC", status: "pending", isRequired: false },
        ],
      },
      {
        level: 2,
        status: "waiting",
        assignments: [
          {
            id: "a007-asgn-2",
            assigneeName: "Finance Controllers",
            assigneeInitials: "FC",
            isGroup: true,
            groupName: "Finance Controllers",
            status: "waiting",
            isRequired: true,
          },
        ],
      },
    ] as ProtoApprovalLevel[],
  },

  // A008: Bypass without rejection – 4 levels, Michael active at Level 2
  {
    id: "t-app-008",
    documentId: "doc-app-008",
    scope: "full_document",
    assignedToUserId: "mc",
    isGroupTask: false,
    slaLabel: "3d left",
    slaUrgency: "warning",
    ruleName: "Capital equipment sign-off",
    currentLevel: 2,
    totalLevels: 4,
    chain: [
      { label: "DP", name: "Diane Park", status: "approved", timestamp: "2026-07-20 08:00" },
      { label: "MC", name: "You", status: "current" },
      { label: "Level 3", name: "Finance Director", status: "future" },
      { label: "Level 4", name: "CFO", status: "future" },
    ],
    protoLevels: [
      {
        level: 1,
        status: "approved",
        assignments: [
          { id: "a008-asgn-1", assigneeName: "Diane Park", assigneeInitials: "DP", status: "approved", timestamp: "2026-07-20 08:00" },
        ],
      },
      {
        level: 2,
        status: "active",
        assignments: [
          { id: "a008-asgn-2", assigneeName: "Michael Chen", assigneeInitials: "MC", status: "pending" },
          { id: "a008-asgn-3", assigneeName: "Finance Manager", assigneeInitials: "FM", status: "pending" },
        ],
      },
      {
        level: 3,
        status: "waiting",
        assignments: [
          { id: "a008-asgn-4", assigneeName: "Jennifer Martinez", assigneeInitials: "JM", status: "waiting" },
        ],
      },
      {
        level: 4,
        status: "waiting",
        assignments: [
          { id: "a008-asgn-5", assigneeName: "Robert Kim (CFO)", assigneeInitials: "RK", status: "waiting" },
        ],
      },
    ] as ProtoApprovalLevel[],
  },

  // A009: Bypass after rejection – Level 2 has 1 approved + 1 rejected
  {
    id: "t-app-009",
    documentId: "doc-app-009",
    scope: "full_document",
    assignedToUserId: "mc",
    isGroupTask: false,
    slaLabel: "2d left",
    slaUrgency: "warning",
    ruleName: "Raw materials procurement sign-off",
    currentLevel: 2,
    totalLevels: 3,
    chain: [
      { label: "SC", name: "Sarah Chen", status: "approved", timestamp: "2026-07-21 09:00" },
      { label: "MC", name: "You", status: "current" },
      { label: "Level 3", name: "Finance Director", status: "future" },
    ],
    protoLevels: [
      {
        level: 1,
        status: "approved",
        assignments: [
          { id: "a009-asgn-1", assigneeName: "Sarah Chen", assigneeInitials: "SC", status: "approved", timestamp: "2026-07-21 09:00" },
        ],
      },
      {
        level: 2,
        status: "active",
        assignments: [
          { id: "a009-asgn-2", assigneeName: "Michael Chen",  assigneeInitials: "MC", status: "pending" },
          { id: "a009-asgn-3", assigneeName: "Budget Owner",  assigneeInitials: "BO", status: "rejected",
            rejectionReason: "CC-2000 materials exceed approved Q3 budget. Please obtain budget exception approval." },
        ],
      },
      {
        level: 3,
        status: "waiting",
        assignments: [
          { id: "a009-asgn-4", assigneeName: "Jennifer Martinez", assigneeInitials: "JM", status: "waiting" },
        ],
      },
    ] as ProtoApprovalLevel[],
  },

  // A010: User Group assignment – Procurement Leads, unclaimed
  {
    id: "t-app-010",
    documentId: "doc-app-010",
    scope: "full_document",
    assignedToUserId: "mc",
    isGroupTask: true,
    groupName: "Procurement Leads",
    slaLabel: "11d left",
    slaUrgency: "normal",
    ruleName: "Network infrastructure approval",
    currentLevel: 1,
    totalLevels: 1,
    chain: [
      { label: "PL", name: "Procurement Leads (Group)", status: "pending_group" },
    ],
    protoLevels: [
      {
        level: 1,
        status: "active",
        assignments: [
          {
            id: "a010-asgn-1",
            assigneeName: "Procurement Leads",
            assigneeInitials: "PL",
            isGroup: true,
            groupName: "Procurement Leads",
            status: "pending",
            isRequired: true,
          },
        ],
      },
    ] as ProtoApprovalLevel[],
  },

  // A011: Invalidated allocation + replacement pending
  {
    id: "t-app-011",
    documentId: "doc-app-011",
    scope: "cost_center",
    scopeCode: "CC-1000",
    scopeOwnerLabel: "Michael Chen",
    assignedToUserId: "mc",
    isGroupTask: false,
    slaLabel: "9d left",
    slaUrgency: "normal",
    ruleName: "Consulting services cost center review",
    currentLevel: 1,
    totalLevels: 1,
    chain: [
      { label: "MC", name: "You", status: "current" },
    ],
    scopeAmount: 11000,
    protoAllocations: [
      {
        id: "a011-alloc-1",
        number: "1.1",
        lineNumber: 1,
        lineDescription: "Strategy consulting",
        costCenter: "CC-OLD",
        amount: 11000,
        parentLineAmount: 11000,
        status: "invalidated",
        approverName: "Michael Chen",
      },
      {
        id: "a011-alloc-2",
        number: "1.2",
        lineNumber: 1,
        lineDescription: "Strategy consulting",
        costCenter: "CC-1000",
        amount: 11000,
        parentLineAmount: 11000,
        status: "pending",
        approverName: "Michael Chen",
      },
    ] as ProtoAllocation[],
    protoLevels: [
      {
        level: 1,
        status: "active",
        assignments: [
          { id: "a011-asgn-1", assigneeName: "Michael Chen", assigneeInitials: "MC", status: "pending", allocCount: 1, allocAmount: 11000 },
        ],
      },
    ] as ProtoApprovalLevel[],
  },

  // A012: Various terminal statuses (no Cancelled)
  {
    id: "t-app-012",
    documentId: "doc-app-012",
    scope: "full_document",
    assignedToUserId: "mc",
    isGroupTask: false,
    slaLabel: "7d left",
    slaUrgency: "normal",
    ruleName: "Energy audit multi-level review",
    currentLevel: 2,
    totalLevels: 4,
    chain: [
      { label: "SC", name: "Sarah Chen", status: "approved", timestamp: "2026-07-21 10:00" },
      { label: "MC", name: "You", status: "current" },
      { label: "Level 3", name: "Skipped", status: "future" },
      { label: "Level 4", name: "CFO", status: "future" },
    ],
    protoLevels: [
      {
        level: 1,
        status: "approved",
        assignments: [
          { id: "a012-asgn-1", assigneeName: "Sarah Chen", assigneeInitials: "SC", status: "approved", timestamp: "2026-07-21 10:00" },
        ],
      },
      {
        level: 2,
        status: "active",
        assignments: [
          { id: "a012-asgn-2", assigneeName: "Michael Chen", assigneeInitials: "MC", status: "pending" },
          { id: "a012-asgn-3", assigneeName: "Unassigned Slot", assigneeInitials: "—", status: "unassigned" },
        ],
      },
      {
        level: 3,
        status: "skipped",
        assignments: [
          { id: "a012-asgn-4", assigneeName: "Finance Controllers", assigneeInitials: "FC", isGroup: true, status: "skipped" },
        ],
      },
      {
        level: 4,
        status: "waiting",
        assignments: [
          { id: "a012-asgn-5", assigneeName: "Robert Kim (CFO)", assigneeInitials: "RK", status: "waiting", isRequired: true },
        ],
      },
    ] as ProtoApprovalLevel[],
  },
];

// ─── Context ──────────────────────────────────────────────────────────────────
interface ApprovalStore {
  state: ApprovalState;
  claimTask: (taskId: string) => void;
  returnTaskToGroup: (taskId: string) => void;
  decideTask: (taskId: string, decision: "approved" | "rejected") => void;
  bypassRemaining: (taskId: string, reason?: string) => void;
  skipProtoAssignment: (taskId: string, assignmentId: string) => void;
  addProtoApprover: (taskId: string, approverName: string, afterLevel: number) => void;
}

const INITIAL_STATE: ApprovalState = {
  currentUserId: "mc",
  platformUsers: USERS,
  documents: [...EXISTING_DOCS, ...PROTO_DOCS],
  tasks: [...EXISTING_MC_TASKS, ...PROTO_MC_TASKS],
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

  const returnTaskToGroup = (taskId: string) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) =>
        t.id === taskId ? { ...t, claimedByUserId: undefined } : t,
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

  const bypassRemaining = (taskId: string, _reason?: string) => {
    // Prototype: mark all waiting/pending protoLevel assignments as bypassed,
    // then advance task to terminal state (remove from queue)
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) => {
        if (t.id !== taskId || !t.protoLevels) return t;
        return {
          ...t,
          protoLevels: t.protoLevels.map((lvl) => ({
            ...lvl,
            status: lvl.status === "approved" ? "approved" : "bypassed",
            assignments: lvl.assignments.map((a) => ({
              ...a,
              status: (a.status === "approved" ? "approved" : "bypassed") as typeof a.status,
            })),
          })),
        };
      }),
    }));
  };

  const skipProtoAssignment = (taskId: string, assignmentId: string) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) => {
        if (t.id !== taskId || !t.protoLevels) return t;
        return {
          ...t,
          protoLevels: t.protoLevels.map((lvl) => ({
            ...lvl,
            assignments: lvl.assignments.map((a) =>
              a.id === assignmentId ? { ...a, status: "skipped" as const } : a,
            ),
          })),
        };
      }),
    }));
  };

  const addProtoApprover = (taskId: string, approverName: string, afterLevel: number) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) => {
        if (t.id !== taskId || !t.protoLevels) return t;
        const initials = approverName.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
        const newLevel: import("@/approval/engine").ProtoApprovalLevel = {
          level: afterLevel + 1,
          status: "waiting",
          assignments: [
            { id: `added-${Date.now()}`, assigneeName: approverName, assigneeInitials: initials, status: "waiting", isRequired: true },
          ],
          manuallyAdded: true,
        };
        const updated = [...t.protoLevels];
        updated.splice(afterLevel, 0, newLevel);
        return {
          ...t,
          totalLevels: t.totalLevels + 1,
          protoLevels: updated.map((lvl, i) => ({ ...lvl, level: i + 1 })),
        };
      }),
    }));
  };

  return (
    <ApprovalStoreContext.Provider
      value={{ state, claimTask, returnTaskToGroup, decideTask, bypassRemaining, skipProtoAssignment, addProtoApprover }}
    >
      {children}
    </ApprovalStoreContext.Provider>
  );
}

export function useApprovalStore(): ApprovalStore {
  const ctx = useContext(ApprovalStoreContext);
  if (!ctx)
    throw new Error("useApprovalStore must be used inside ApprovalStoreProvider");
  return ctx;
}
