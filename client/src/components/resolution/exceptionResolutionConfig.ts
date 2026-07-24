import {
  ArrowRightLeft,
  Ban,
  Banknote,
  Calendar,
  CheckCircle,
  ClipboardCheck,
  Copy,
  FileSearch,
  Landmark,
  Link2,
  ListChecks,
  Mail,
  PauseCircle,
  Scale,
  Search,
  Send,
  ShieldCheck,
  UserCog,
  type LucideIcon,
} from "lucide-react";
import type { Exception } from "@/components/ExceptionsTable";
import {
  CTA_LABELS,
  FIELD_LABELS,
  HELPER_TEXT,
  OWNER_OPTIONS,
  ALERT_TEXT,
  SECTION_LABELS,
  TOAST_LABELS,
  formatCurrency as fmt,
} from "./resolutionLabels";

export type ResolutionOutcome =
  | "resolve"
  | "resolve_reject"
  | "keep_open"
  | "reassign"
  | "convert_hold"
  | "open_lines";

export interface ResolutionSubmission {
  actionId: string;
  actionTitle: string;
  outcome: ResolutionOutcome;
  toastTitle: string;
  toastDescription?: string;
  newOwner?: string;
  note?: string;
  holdType?: string;
}

export interface ResolutionSectionSpec {
  id: string;
  type:
    | "note"
    | "input"
    | "search"
    | "select"
    | "date"
    | "checklist"
    | "kv"
    | "compare"
    | "alert"
    | "badges"
    | "info"
    | "dynamicField"
    | "wbsLineTable"
    | "deliveryLineTable"
    | "lineTypeTable"
    | "uomLineTable"
    | "supplierSearch"
    | "ibanSearch"
    | "ibanDropdown";
  label?: string;
  placeholder?: string;
  options?: string[];
  items?: string[];
  rows?: [string, string][];
  cards?: { title: string; rows: [string, string][] }[];
  variant?: "warning" | "destructive" | "info";
  text?: string;
  showFor?: string[];
  fieldKind?: "input" | "search" | "select" | "date";
  warningRowIndex?: number;
  wbsLines?: { lineNo: number; description: string; amount: number; hasMultipleAssignments?: boolean }[];
  deliveryLines?: { lineNo: number; poNumber: string; description: string; amount: number; currentDeliveryNote?: string }[];
  lineTypeLines?: { lineNo: number; poNumber?: string; description: string; amount: number; currentLineType?: string }[];
  uomLines?: { lineNo: number; poNumber?: string; description: string; poUom: string; amount: number; currentLineUom?: string }[];
  bankAccounts?: { iban: string; bankName: string; type: string }[];
  defaultValue?: string;
  allowPartial?: boolean;
}

export interface ResolutionActionSpec {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  cta: string;
  outcome: ResolutionOutcome;
  toastTitle: string;
  toastDescription?: string;
  requires?: string[];
  newOwner?: string;
  warning?: string;
  holdType?: string;
  future?: boolean;
}

export interface ResolutionPanelConfig {
  sectionTitle: string;
  fields: ResolutionSectionSpec[];
  actions: ResolutionActionSpec[];
  hideDocumentValue?: boolean;
  noDefaultSelection?: boolean;
}

export const NOTE_FALLBACK: ResolutionSectionSpec = {
  id: "note",
  type: "note",
  label: FIELD_LABELS.resolutionNote,
};

/**
 * Dynamic field mapping: given the first supporting condition of a
 * Missing Required Field / Invalid Field Format exception, decide which
 * correction input to render.
 */
export interface DynamicFieldSpec {
  kind: "input" | "search" | "select" | "date";
  label: string;
  placeholder?: string;
  options?: string[];
}

const DYNAMIC_FIELD_MAP: { match: RegExp; build: (fieldName: string) => DynamicFieldSpec }[] = [
  { match: /project code/i, build: (f) => ({ kind: "search", label: f, placeholder: `Search ${f}...` }) },
  { match: /document number/i, build: (f) => ({ kind: "input", label: f, placeholder: `Enter ${f}...` }) },
  { match: /tax id/i, build: (f) => ({ kind: "input", label: f, placeholder: `Enter ${f}...` }) },
  { match: /delivery note/i, build: (f) => ({ kind: "input", label: f, placeholder: `Enter ${f}...` }) },
  { match: /iban/i, build: (f) => ({ kind: "input", label: f, placeholder: `Enter ${f}...` }) },
  { match: /source/i, build: (f) => ({ kind: "select", label: f, options: ["Email Capture", "Portal Upload", "EDI", "Scan"] }) },
  { match: /(document date|due date|received date)/i, build: (f) => ({ kind: "date", label: f }) },
  { match: /currency/i, build: (f) => ({ kind: "select", label: f, options: ["EUR", "USD", "GBP", "CAD", "CHF"] }) },
];

export function resolveDynamicField(supportingCondition: string | undefined): DynamicFieldSpec {
  const condition = supportingCondition || "";
  const fieldName = condition.replace(/\s+(Is Empty|Does Not Match.*|Is Not.*|Is One Of.*).*/i, "").trim() || "Value";
  for (const entry of DYNAMIC_FIELD_MAP) {
    if (entry.match.test(fieldName)) return entry.build(fieldName);
  }
  return { kind: "input", label: fieldName, placeholder: `Enter ${fieldName}...` };
}

/**
 * Parses a supportingConditionText into { field, comparator, value }.
 * Handles: PO Number, Supplier Tax ID, Document Number, Project Code.
 * Comparators: Is Empty, Is Not Empty, Matches Regex Pattern, Does Not Match Regex Pattern, Contains, Does Not Contain.
 */
function parseFieldCondition(text: string | undefined): { field: string; comparator: string; value: string } {
  const t = text || "";
  const FIELDS = ["PO Number", "Supplier Tax ID", "Document Number", "Project Code", "Delivery Note", "IBAN"];
  // Order matters: longer/more-specific comparators first
  const COMPARATORS = [
    "Does Not Match Regex Pattern",
    "Matches Regex Pattern",
    "Does Not Contain",
    "Is Not Empty",
    "Is Empty",
    "Contains",
  ];
  for (const field of FIELDS) {
    if (t.startsWith(field + " ")) {
      const rest = t.slice(field.length + 1);
      for (const comp of COMPARATORS) {
        if (rest.startsWith(comp)) {
          return { field, comparator: comp, value: rest.slice(comp.length).trim() };
        }
      }
    }
  }
  return { field: "", comparator: "", value: "" };
}

/** Returns the standard accounting-object warning config (no actions). */
function acctObjectWarning(sectionTitle: string): ResolutionPanelConfig {
  return {
    sectionTitle,
    fields: [{
      id: "acct-obj-note",
      type: "alert" as const,
      variant: "warning" as const,
      text: "Accounting object fields such as Project Code (WBS) must be corrected in the document coding view. Open the document to edit accounting distributions directly.",
    }],
    actions: [],
  };
}

const UOM_LINES: ResolutionSectionSpec["uomLines"] = [
  { lineNo: 1, poNumber: "PO-2024-7301", description: "Steel Pipes 50mm", poUom: "EA", amount: 9600 },
  { lineNo: 2, poNumber: "PO-2024-7301", description: "Copper Fittings", poUom: "KG", amount: 3200 },
  { lineNo: 3, poNumber: "PO-2024-7302", description: "Insulation Material", poUom: "M2", amount: 2100 },
];
const UOM_LINES_1: ResolutionSectionSpec["uomLines"] = [
  { lineNo: 1, poNumber: "PO-2024-7301", description: "Steel Pipes 50mm", poUom: "EA", amount: 9600, currentLineUom: "KG" },
];

const SINGLE_UOM_INVOICES = new Set(["INV-2024-1505"]);

const LINE_TYPE_LINES: ResolutionSectionSpec["lineTypeLines"] = [
  { lineNo: 1, poNumber: "PO-2024-8210", description: "Consulting Services Q3", amount: 12400 },
  { lineNo: 2, poNumber: "PO-2024-8210", description: "Travel & Expenses", amount: 1850 },
  { lineNo: 3, poNumber: "PO-2024-8211", description: "Software Licensing", amount: 8650 },
];
const LINE_TYPE_LINES_1: ResolutionSectionSpec["lineTypeLines"] = [
  { lineNo: 1, poNumber: "PO-2024-8210", description: "Consulting Services Q3", amount: 12400 },
];

const SINGLE_LINE_TYPE_INVOICES = new Set([
  "INV-2024-1485", "INV-2024-1486", "INV-2024-1487", "INV-2024-1488",
]);

const DELIVERY_LINES_BLANK: ResolutionSectionSpec["deliveryLines"] = [
  { lineNo: 1, poNumber: "PO-2024-6100", description: "Industrial Shelving Units", amount: 4200 },
  { lineNo: 2, poNumber: "PO-2024-6100", description: "Packing Materials", amount: 875 },
  { lineNo: 3, poNumber: "PO-2024-6101", description: "Safety Equipment", amount: 3150 },
];
const DELIVERY_LINES_BLANK_1: ResolutionSectionSpec["deliveryLines"] = [
  { lineNo: 1, poNumber: "PO-2024-6100", description: "Industrial Shelving Units", amount: 4200 },
];

const DELIVERY_LINES_EXISTING: ResolutionSectionSpec["deliveryLines"] = [
  { lineNo: 1, poNumber: "PO-2024-6100", description: "Industrial Shelving Units", amount: 4200, currentDeliveryNote: "DN-2024-00891" },
  { lineNo: 2, poNumber: "PO-2024-6100", description: "Packing Materials", amount: 875, currentDeliveryNote: "DN-2024-00892" },
  { lineNo: 3, poNumber: "PO-2024-6101", description: "Safety Equipment", amount: 3150, currentDeliveryNote: "DN-2024-00893" },
];
const DELIVERY_LINES_EXISTING_1: ResolutionSectionSpec["deliveryLines"] = [
  { lineNo: 1, poNumber: "PO-2024-6100", description: "Industrial Shelving Units", amount: 4200, currentDeliveryNote: "DN-2024-00891" },
];

const DELIVERY_LINES_BAD: ResolutionSectionSpec["deliveryLines"] = [
  { lineNo: 1, poNumber: "PO-2024-6100", description: "Industrial Shelving Units", amount: 4200, currentDeliveryNote: "DN-TEMP-2024-001" },
  { lineNo: 2, poNumber: "PO-2024-6100", description: "Packing Materials", amount: 875, currentDeliveryNote: "DN-TEMP-2024-002" },
  { lineNo: 3, poNumber: "PO-2024-6101", description: "Safety Equipment", amount: 3150, currentDeliveryNote: "DN-TEMP-2024-003" },
];
const DELIVERY_LINES_BAD_1: ResolutionSectionSpec["deliveryLines"] = [
  { lineNo: 1, poNumber: "PO-2024-6100", description: "Industrial Shelving Units", amount: 4200, currentDeliveryNote: "DN-TEMP-2024-001" },
];

const SINGLE_LINE_DELIVERY_INVOICES = new Set([
  "INV-2024-1441", "INV-2024-1442", "INV-2024-1443",
  "INV-2024-1444", "INV-2024-1445", "INV-2024-1446",
]);

const OPEN_DOCUMENT_INVOICES = new Set([
  "INV-2024-1410", "INV-2024-1437", "INV-2024-1438",
  "INV-2024-1439", "INV-2024-1440", "INV-2024-1412",
]);

const NO_KEEPVAL_INVOICES = new Set([
  "INV-2024-1405", "INV-2024-1420", "INV-2024-1421", "INV-2024-1422", "INV-2024-1423",
  "INV-2024-1424", "INV-2024-1425", "INV-2024-1427", "INV-2024-1411", "INV-2024-1429",
  "INV-2024-1430", "INV-2024-1431", "INV-2024-1432", "INV-2024-1433", "INV-2024-1434",
  "INV-2024-1435", "INV-2024-1436",
  "INV-2024-1442", "INV-2024-1443", "INV-2024-1444", "INV-2024-1445", "INV-2024-1446",
  "INV-2024-1489", "INV-2024-1490", "INV-2024-1491", "INV-2024-1492", "INV-2024-1493", "INV-2024-1494",
  "INV-2024-1495", "INV-2024-1496",
  "INV-2024-1505",
]);

const IBAN_DROPDOWN_INVOICES = new Set([
  "INV-2024-1447", "INV-2024-1448", "INV-2024-1449",
  "INV-2024-1450", "INV-2024-1451", "INV-2024-1452",
]);

const INVOICE_BANK_ACCOUNTS: Record<string, { iban: string; bankName: string; type: string }[]> = {
  "INV-2024-1447": [
    { iban: "NL91 ABNA 0417 1643 00", bankName: "ABN AMRO", type: "Primary" },
    { iban: "DE89 3704 0044 0532 0130 00", bankName: "Commerzbank AG", type: "Secondary" },
  ],
  "INV-2024-1448": [],
  "INV-2024-1449": [
    { iban: "DE89 3704 0044 0532 0130 00", bankName: "Commerzbank AG", type: "Primary" },
    { iban: "DE02 1203 0000 0000 2020 51", bankName: "Deutsche Kreditbank", type: "Secondary" },
  ],
  "INV-2024-1450": [
    { iban: "DE27 1007 7777 0209 2967 00", bankName: "Deutsche Bank", type: "Primary" },
    { iban: "DE02 1203 0000 0000 2020 51", bankName: "Deutsche Kreditbank", type: "Secondary" },
  ],
  "INV-2024-1451": [
    { iban: "GB29 NWBK 6016 1331 9268 19", bankName: "NatWest Bank", type: "Primary" },
    { iban: "FR76 3000 6000 0112 3456 7890 189", bankName: "BNP Paribas", type: "Secondary" },
  ],
  "INV-2024-1452": [
    { iban: "DE89 3704 0044 0532 0130 00", bankName: "Commerzbank AG", type: "Primary" },
    { iban: "NL91 ABNA 0417 1643 00", bankName: "ABN AMRO", type: "Secondary" },
  ],
};

export const exceptionResolutionConfig: Record<string, (exc: Exception) => ResolutionPanelConfig> = {
  "Compliance Hold": (exc) => {
    const releaseAction = { id: "release", title: "Release Compliance Hold", description: "Compliance review complete, release the document for processing", icon: ShieldCheck, cta: CTA_LABELS.releaseHold, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedContinue, requires: ["checklist", "note"] };
    const keepAction = { id: "keep", title: CTA_LABELS.keepOnHold, description: "Compliance review still in progress, keep the document blocked", icon: PauseCircle, cta: CTA_LABELS.keepOnHold, outcome: "keep_open", toastTitle: TOAST_LABELS.remainsOnHold, requires: ["note"] };
    const isInv1300 = exc?.invoice === "INV-2024-1300";
    return {
      sectionTitle: SECTION_LABELS.complianceReview,
      hideDocumentValue: true,
      noDefaultSelection: isInv1300 ? true : undefined,
      fields: [
        { id: "checklist", type: "checklist", label: "Compliance checklist", items: ["Compliance check completed", "Sanctions / policy risk cleared", "Tax / regulatory review cleared"] },
        { id: "note", type: "note", label: FIELD_LABELS.resolutionNote },
      ],
      actions: isInv1300 ? [releaseAction] : [releaseAction, keepAction],
    };
  },
  "Legal Hold": (exc?: { invoice?: string }) => ({
    sectionTitle: SECTION_LABELS.legalClearance,
    hideDocumentValue: true,
    noDefaultSelection: exc?.invoice === "INV-2024-1301" ? true : undefined,
    fields: [
      { id: "warn", type: "alert" as const, variant: "warning" as const, text: "Document held due to legal instruction or legal risk." },
      { id: "note", type: "note", label: FIELD_LABELS.resolutionNote },
      { id: "reference", type: "input", label: "Reference number (optional)", placeholder: "e.g. LGL-2026-0042" },
    ],
    actions: exc?.invoice === "INV-2024-1301"
      ? [
          { id: "release", title: "Release Legal Hold", description: "Legal clearance received, release the document", icon: Scale, cta: CTA_LABELS.releaseHold, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
        ]
      : [
          { id: "release", title: "Release Legal Hold", description: "Legal clearance received, release the document", icon: Scale, cta: CTA_LABELS.releaseHold, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
          { id: "keep", title: CTA_LABELS.keepOnHold, description: "Awaiting legal instruction, keep the document blocked", icon: PauseCircle, cta: CTA_LABELS.keepOnHold, outcome: "keep_open", toastTitle: TOAST_LABELS.remainsOnHold, requires: ["note"] },
        ],
  }),
  "AP Processing Hold": (exc?: { invoice?: string }) => ({
    sectionTitle: SECTION_LABELS.apProcessingReview,
    hideDocumentValue: true,
    noDefaultSelection: exc?.invoice === "INV-2024-1302" ? true : undefined,
    fields: [
      { id: "warn", type: "alert" as const, variant: "warning" as const, text: "Document held from further processing." },
      { id: "note", type: "note", label: FIELD_LABELS.resolutionNote },
      { id: "owner", type: "select", label: FIELD_LABELS.reassignTo, options: OWNER_OPTIONS, showFor: ["reassign"] },
    ],
    actions: exc?.invoice === "INV-2024-1302"
      ? [
          { id: "resolved", title: "Mark AP Issue Resolved", description: "The AP processing issue has been addressed", icon: CheckCircle, cta: CTA_LABELS.updateHold, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
        ]
      : [
          { id: "resolved", title: "Mark AP Issue Resolved", description: "The AP processing issue has been addressed", icon: CheckCircle, cta: CTA_LABELS.updateHold, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
          { id: "reassign", title: "Reassign to AP Manager", description: "Route this hold to a different owner for handling", icon: UserCog, cta: CTA_LABELS.updateHold, outcome: "reassign", toastTitle: TOAST_LABELS.holdReassigned, requires: ["owner"], newOwner: "AP Manager" },
          { id: "keep", title: CTA_LABELS.keepOnHold, description: "Issue not yet resolved, keep the document blocked", icon: PauseCircle, cta: CTA_LABELS.updateHold, outcome: "keep_open", toastTitle: TOAST_LABELS.remainsOnHold, requires: ["note"] },
        ],
  }),
  "Supplier Investigation": (exc?: { invoice?: string }) => ({
    sectionTitle: SECTION_LABELS.supplierInvestigation,
    hideDocumentValue: true,
    noDefaultSelection: exc?.invoice === "INV-2024-1303" ? true : undefined,
    fields: [
      { id: "warn", type: "alert" as const, variant: "warning" as const, text: "Supplier under investigation. Verify supplier details through a known contact before releasing." },
      { id: "note", type: "note" as const, label: FIELD_LABELS.resolutionNote, showFor: ["confirm"] },
    ],
    actions: exc?.invoice === "INV-2024-1303"
      ? [
          { id: "confirm", title: "Confirm Supplier and Continue", description: "Supplier verified, release the document for processing", icon: CheckCircle, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
        ]
      : [
          { id: "confirm", title: "Confirm Supplier and Continue", description: "Supplier verified, release the document for processing", icon: CheckCircle, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
          { id: "keep", title: "Keep Under Investigation", description: "Investigation ongoing, keep the document blocked", icon: PauseCircle, cta: CTA_LABELS.submit, outcome: "keep_open" as const, toastTitle: TOAST_LABELS.remainsOnHold },
        ],
  }),
  Disputed: (exc?: { invoice?: string }) => ({
    sectionTitle: SECTION_LABELS.disputeResolution,
    hideDocumentValue: true,
    noDefaultSelection: exc?.invoice === "INV-2024-1304" ? true : undefined,
    fields: [
      { id: "warn", type: "alert" as const, variant: "warning" as const, text: "Document held due to a business dispute." },
      { id: "note", type: "note", label: FIELD_LABELS.resolutionNote },
    ],
    actions: exc?.invoice === "INV-2024-1304"
      ? [
          { id: "resolved", title: "Dispute Resolved - Continue", description: "Dispute settled with the supplier, continue processing", icon: CheckCircle, cta: CTA_LABELS.submitResolution, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
        ]
      : [
          { id: "resolved", title: "Dispute Resolved - Continue", description: "Dispute settled with the supplier, continue processing", icon: CheckCircle, cta: CTA_LABELS.submitResolution, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
          { id: "keep", title: "Keep Disputed", description: "Dispute unresolved, keep the document blocked", icon: PauseCircle, cta: CTA_LABELS.submitResolution, outcome: "keep_open" as const, toastTitle: TOAST_LABELS.remainsOnHold, requires: ["note"] },
        ],
  }),
  "Variance Hold": (exc?: { invoice?: string }) => ({
    sectionTitle: SECTION_LABELS.varianceComparison,
    hideDocumentValue: true,
    noDefaultSelection: exc?.invoice === "INV-2024-1305" ? true : undefined,
    fields: [
      { id: "warn", type: "alert" as const, variant: "warning" as const, text: "Document held due to financial or matching variance." },
      { id: "note", type: "note" as const, label: FIELD_LABELS.resolutionNote },
    ],
    actions: exc?.invoice === "INV-2024-1305"
      ? [
          { id: "accept", title: "Accept Variance", description: "Approve the difference and continue processing", icon: CheckCircle, cta: CTA_LABELS.submitResolution, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
        ]
      : [
          { id: "accept", title: "Accept Variance", description: "Approve the difference and continue processing", icon: CheckCircle, cta: CTA_LABELS.submitResolution, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
          { id: "keep", title: "Keep Hold", description: "Variance under review, keep the document on hold", icon: PauseCircle, cta: CTA_LABELS.submitResolution, outcome: "keep_open" as const, toastTitle: TOAST_LABELS.remainsOnHold, requires: ["note"] },
        ],
  }),
  "Quality Hold": (exc?: { invoice?: string }) => ({
    sectionTitle: SECTION_LABELS.qualityReview,
    hideDocumentValue: true,
    noDefaultSelection: exc?.invoice === "INV-2024-1306" ? true : undefined,
    fields: [
      { id: "warn", type: "alert" as const, variant: "warning" as const, text: "Document held due to goods or service quality concern." },
      { id: "note", type: "note", label: FIELD_LABELS.resolutionNote },
    ],
    actions: exc?.invoice === "INV-2024-1306"
      ? [
          { id: "accept", title: "Confirm Accepted", description: "Goods or services accepted, release the document", icon: CheckCircle, cta: CTA_LABELS.submitReview, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
        ]
      : [
          { id: "accept", title: "Confirm Accepted", description: "Goods or services accepted, release the document", icon: CheckCircle, cta: CTA_LABELS.submitReview, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
          { id: "keep", title: CTA_LABELS.keepOnHold, description: "Quality review still in progress", icon: PauseCircle, cta: CTA_LABELS.submitReview, outcome: "keep_open" as const, toastTitle: TOAST_LABELS.remainsOnHold },
        ],
  }),
  "Internal Inquiry": (exc?: { invoice?: string }) => ({
    sectionTitle: SECTION_LABELS.internalInquiry,
    hideDocumentValue: true,
    noDefaultSelection: exc?.invoice === "INV-2024-1307" ? true : undefined,
    fields: [
      { id: "warn", type: "alert" as const, variant: "warning" as const, text: "Document held for internal clarification." },
      { id: "note", type: "note", label: FIELD_LABELS.resolutionNote },
    ],
    actions: exc?.invoice === "INV-2024-1307"
      ? [
          { id: "resolved", title: "Inquiry Resolved", description: "Internal question answered, release the document", icon: CheckCircle, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
        ]
      : [
          { id: "resolved", title: "Inquiry Resolved", description: "Internal question answered, release the document", icon: CheckCircle, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
          { id: "keep", title: "Keep on Hold", description: "Awaiting internal response", icon: PauseCircle, cta: CTA_LABELS.submit, outcome: "keep_open" as const, toastTitle: TOAST_LABELS.inquiryRemainsOpen },
        ],
  }),
  "Supplier Blocked": (exc) => {
    const sc = exc.supportingConditionText || "";
    if (sc.includes("Is Any Of")) {
      return {
        sectionTitle: SECTION_LABELS.supplierBlockReview,
        fields: [
          { id: "warn", type: "alert" as const, variant: "warning" as const, text: ALERT_TEXT.openDocumentToResolve },
        ],
        actions: [],
      };
    }
    return {
      sectionTitle: SECTION_LABELS.supplierBlockReview,
      fields: [
        { id: "supplier", type: "kv" as const, label: "Supplier", rows: [["Supplier", exc.vendor], ["Supplier number", "V-88214"]] as [string, string][] },
        { id: "blocks", type: "badges" as const, label: "Block indicators", items: ["Payment Block", "Posting Block"] },
        { id: "warn", type: "alert" as const, variant: "warning" as const, text: HELPER_TEXT.supplierBlockRestricted },
      ],
      actions: [
        { id: "hold", title: "Convert to Supplier Investigation Hold", description: "Escalate to a blocking investigation and place the document on hold", icon: PauseCircle, cta: CTA_LABELS.submit, outcome: "convert_hold" as const, toastTitle: TOAST_LABELS.placedOnHold },
        { id: "continue", title: "Mark Reviewed and Continue", description: "Block reviewed and acceptable, continue processing", icon: CheckCircle, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.markedReviewed, requires: ["note"] },
      ],
    };
  },
  "Supplier Not Found": () => ({
    sectionTitle: SECTION_LABELS.identifySupplier,
    hideDocumentValue: true,
    fields: [
      { id: "supplierPick", type: "supplierSearch" as const },
    ],
    actions: [
      { id: "correct", title: "Correct value", description: "Select the correct supplier from master data and reprocess", icon: CheckCircle, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["supplierPick"] },
    ],
  }),
  "Supplier Bank Details Changed": () => ({
    sectionTitle: SECTION_LABELS.bankDetailVerification,
    fields: [
      { id: "cmp", type: "compare", cards: [
        { title: "Current bank details", rows: [["IBAN", "DE89 3704 0044 0532 0130 00"], ["Bank", "Commerzbank AG"]] },
        { title: "Previous bank details", rows: [["IBAN", "DE02 1203 0000 0000 2020 51"], ["Bank", "Deutsche Kreditbank"]] },
      ] },
      { id: "changed", type: "kv", rows: [["Last changed", "June 18, 2026 (24 days ago)"]] },
      { id: "warn", type: "alert", variant: "warning", text: HELPER_TEXT.bankDetailsChangedPayment },
    ],
    actions: [
      { id: "verified", title: "Confirm Bank Details Verified", description: "Change verified with the supplier through a trusted channel", icon: Landmark, cta: CTA_LABELS.submitVerification, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
      { id: "mdm", title: "Request MDM Verification", description: "Ask Master Data Management to verify the bank change", icon: Send, cta: CTA_LABELS.submitVerification, outcome: "reassign", toastTitle: TOAST_LABELS.requestSent, newOwner: "MDM Specialist" },
      { id: "hold", title: "Convert to Supplier Investigation Hold", description: "Escalate to a blocking investigation and place the document on hold", icon: PauseCircle, cta: CTA_LABELS.submitVerification, outcome: "convert_hold", toastTitle: TOAST_LABELS.placedOnHold },
    ],
  }),
  "Suspected Duplicate": (exc) => ({
    sectionTitle: SECTION_LABELS.duplicateComparison,
    fields: [
      { id: "cmp", type: "compare", cards: [
        { title: "This Document", rows: [["Document number", exc.invoice], ["Supplier", exc.vendor], ["Date", exc.invoiceDate || "2026-07-01"], ["Amount", fmt(exc.amount)]] },
        { title: "Existing Document", rows: [["Document number", exc.duplicateMatch?.invoiceNumber || "INV-2024-1288"], ["Supplier", exc.duplicateMatch?.vendor || exc.vendor], ["Date", exc.duplicateMatch?.invoiceDate || "2026-07-01"], ["Amount", fmt(exc.duplicateMatch?.amount ?? exc.amount)], ["Status", exc.duplicateMatch?.status || "Posted"]] },
      ] },
      { id: "matches", type: "badges", label: "Matching fields", items: ["Supplier", "Document Number", "Document Date", "Amount"] },
    ],
    actions: [
      { id: "unique", title: CTA_LABELS.markAsUnique, description: "This is a distinct document, continue processing", icon: CheckCircle, cta: CTA_LABELS.markAsUnique, outcome: "resolve", toastTitle: TOAST_LABELS.markedUnique },
      { id: "duplicate", title: CTA_LABELS.confirmDuplicate, description: "Reject this document as a duplicate of the existing one", icon: Copy, cta: CTA_LABELS.confirmDuplicate, outcome: "resolve_reject", toastTitle: TOAST_LABELS.confirmedDuplicate, warning: "This will reject and cancel the document. The existing document remains unaffected." },
    ],
  }),
  "Closed / Invalid PO": (exc) => {
    const noKV = NO_KEEPVAL_INVOICES.has(exc?.invoice || "");
    const closedPoActions: ResolutionActionSpec[] = [
      { id: "replace", title: "Update PO Reference", description: "Link the document to a valid open purchase order and reprocess", icon: FileSearch, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["po"] },
      { id: "keepval", title: "Keep Current Value", description: "The PO reference on the document is correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
    ];
    return {
      sectionTitle: SECTION_LABELS.poValidation,
      fields: [
        { id: "po", type: "search" as const, label: FIELD_LABELS.correctedValue, placeholder: "Search open purchase orders...", showFor: ["replace"] },
        { id: "note", type: "note" as const, label: FIELD_LABELS.resolutionNote, showFor: ["keepval"] },
      ],
      actions: noKV ? closedPoActions.filter((a) => a.id !== "keepval") : closedPoActions,
    };
  },
  "Missing Header PO Reference": (exc) => {
    const noKV = NO_KEEPVAL_INVOICES.has(exc?.invoice || "");
    const allActions: ResolutionActionSpec[] = [
      { id: "add", title: "Update PO Reference", description: "Link the document to a purchase order and send for reprocessing.", icon: Link2, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["po"] },
      { id: "keepval", title: "Keep Current Value", description: "The captured value is correct — no PO reference needed", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
    ];
    return {
      sectionTitle: SECTION_LABELS.addPoReference,
      fields: [
        { id: "po", type: "search", label: FIELD_LABELS.correctedValue, placeholder: "Search open purchase orders...", showFor: ["add"] },
        { id: "note", type: "note", label: FIELD_LABELS.resolutionNote, showFor: ["keepval"] },
      ],
      actions: noKV ? allActions.filter((a) => a.id !== "keepval") : allActions,
    };
  },
  "Missing Goods Receipt": () => ({
    sectionTitle: SECTION_LABELS.goodsReceiptReview,
    fields: [
      { id: "msg", type: "info", text: HELPER_TEXT.missingGoodsReceipt },
      { id: "note", type: "note", label: FIELD_LABELS.resolutionNote, showFor: ["proceed"] },
    ],
    actions: [
      { id: "received", title: "Mark GR Received and Reprocess", description: "Goods receipt has been posted, reprocess the document", icon: CheckCircle, cta: CTA_LABELS.submit, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedReprocess },
      { id: "buyer", title: "Request Buyer Follow-up", description: "Ask the buyer to post the goods receipt", icon: Send, cta: CTA_LABELS.submit, outcome: "reassign", toastTitle: TOAST_LABELS.requestSent, newOwner: "Buyer" },
      { id: "proceed", title: "Proceed Without GR", description: "Continue processing without a goods receipt", icon: ArrowRightLeft, cta: CTA_LABELS.submit, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
    ],
  }),
  "Inactive GL Account": () => ({
    sectionTitle: SECTION_LABELS.correctGlAccount,
    fields: [
      { id: "gl", type: "select", label: "Replacement GL account", options: ["6100-100 - Office Supplies", "6200-200 - IT Equipment", "6300-300 - Professional Services", "6400-400 - Marketing Expenses", "6500-500 - Travel & Entertainment", "6600-600 - Utilities"], showFor: ["replace"] },
    ],
    actions: [
      { id: "replace", title: "Replace GL Account", description: "Recode the document to an active GL account", icon: ListChecks, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["gl"] },
      { id: "reactivate", title: "Request GL Reactivation", description: "Ask Master Data Management to reactivate the account", icon: Send, cta: CTA_LABELS.updateAndReprocess, outcome: "reassign", toastTitle: TOAST_LABELS.requestSent, newOwner: "MDM Specialist" },
      { id: "reviewed", title: CTA_LABELS.markReviewed, description: "Reviewed without changing the GL account", icon: ClipboardCheck, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve", toastTitle: TOAST_LABELS.markedReviewed, requires: ["note"] },
    ],
  }),
  "Currency Mismatch": () => ({
    sectionTitle: SECTION_LABELS.currencyReview,
    fields: [
      { id: "warn", type: "alert" as const, variant: "warning" as const, text: ALERT_TEXT.openDocumentToResolve },
    ],
    actions: [],
  }),
  "Calculation / Amount Error": (exc) => {
    const sc = exc.supportingConditionText || "";

    if (sc.includes("Zero Value Document")) {
      return {
        sectionTitle: SECTION_LABELS.amountCalculationReview,
        fields: [
          { id: "warn", type: "alert" as const, variant: "warning" as const, text: ALERT_TEXT.openDocumentToResolve },
        ],
        actions: [],
      };
    }

    const isTaxDoesNotEqualSum = sc.includes("Tax Amount") && sc.includes("Does Not Equal Sum of Lines");
    const isTotalDoesNotEqualSum = sc.includes("Total Amount") && sc.includes("Does Not Equal Sum of Lines");
    const prefillValue = isTaxDoesNotEqualSum
      ? fmt(Math.round(exc.amount * 0.05 * 100) / 100)
      : isTotalDoesNotEqualSum
        ? fmt(Math.round(exc.amount * 0.99 * 100) / 100)
        : undefined;

    return {
      sectionTitle: SECTION_LABELS.amountCalculationReview,
      fields: [
        { id: "amount", type: "input" as const, label: FIELD_LABELS.correctedValue, placeholder: prefillValue || "Enter corrected amount...", showFor: ["correct"] },
        { id: "note", type: "note" as const, label: FIELD_LABELS.resolutionNote, showFor: ["keepval"] },
      ],
      actions: [
        { id: "correct", title: "Correct value", description: "Provide the corrected value and reprocess", icon: Banknote, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["amount"] },
        { id: "keepval", title: "Keep Current Value", description: "The captured value is correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
      ],
    };
  },
  "Missing Required Field": (exc) => {
    const sc = exc.supportingConditionText || "";
    const noKV = NO_KEEPVAL_INVOICES.has(exc?.invoice || "");
    if (sc.includes("Project Code")) {
      if (OPEN_DOCUMENT_INVOICES.has(exc?.invoice || "")) {
        return { sectionTitle: SECTION_LABELS.completeMissingField, fields: [{ id: "warn", type: "alert" as const, variant: "warning" as const, text: ALERT_TEXT.openDocumentToResolve }], actions: [] };
      }
      return acctObjectWarning(SECTION_LABELS.completeMissingField);
    }
    if (sc.includes("PO Number")) {
      const poActions: ResolutionActionSpec[] = [
        { id: "add", title: "Add PO Reference", description: "Link the document to a purchase order and send for reprocessing.", icon: Link2, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["po"] },
        { id: "keepval", title: "Keep Current Value", description: "No PO reference is required for this document", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
      ];
      return {
        sectionTitle: SECTION_LABELS.addPoReference,
        noDefaultSelection: noKV ? true : undefined,
        fields: [
          { id: "po", type: "search", label: FIELD_LABELS.correctedValue, placeholder: "Search open purchase orders...", showFor: ["add"] },
          { id: "note", type: "note" as const, label: FIELD_LABELS.resolutionNote, showFor: ["keepval"] },
        ],
        actions: noKV ? poActions.filter((a) => a.id !== "keepval") : poActions,
      };
    }
    if (sc.includes("Delivery Note")) {
      return {
        sectionTitle: SECTION_LABELS.completeMissingField,
        fields: [
          { id: "deliveryNotes", type: "deliveryLineTable" as const, deliveryLines: SINGLE_LINE_DELIVERY_INVOICES.has(exc?.invoice || "") ? DELIVERY_LINES_BLANK_1 : DELIVERY_LINES_BLANK, showFor: ["add"] },
        ],
        actions: [
          { id: "add", title: "Add Missing Value", description: "Provide the missing value and reprocess", icon: CheckCircle, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["deliveryNotes"] },
        ],
      };
    }
    if (sc.includes("IBAN")) {
      const useDropdown = IBAN_DROPDOWN_INVOICES.has(exc?.invoice || "");
      const bankAccounts = INVOICE_BANK_ACCOUNTS[exc?.invoice || ""] ?? [];
      return {
        sectionTitle: SECTION_LABELS.completeMissingField,
        fields: [
          useDropdown
            ? { id: "iban", type: "ibanDropdown" as const, bankAccounts, showFor: ["add"] }
            : { id: "iban", type: "ibanSearch" as const, showFor: ["add"] },
        ],
        actions: [
          { id: "add", title: "Add Missing Value", description: "Provide the missing value and reprocess", icon: Landmark, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["iban"] },
        ],
      };
    }
    const dyn = resolveDynamicField(exc.supportingConditionText);
    const dynActions: ResolutionActionSpec[] = [
      { id: "add", title: "Add Missing Value", description: "Provide the missing value and reprocess", icon: CheckCircle, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["value"] },
      { id: "keepval", title: "Keep Current Value", description: "The captured value is correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
    ];
    return {
      sectionTitle: SECTION_LABELS.completeMissingField,
      noDefaultSelection: noKV ? true : undefined,
      fields: [
        { id: "value", type: "dynamicField", label: FIELD_LABELS.correctedValue, placeholder: dyn.placeholder, options: dyn.options, fieldKind: dyn.kind, showFor: ["add"] },
        { id: "note", type: "note" as const, label: FIELD_LABELS.resolutionNote, showFor: ["keepval"] },
      ],
      actions: noKV ? dynActions.filter((a) => a.id !== "keepval") : dynActions,
    };
  },
  "Invalid Field Format": (exc) => {
    const sc = exc.supportingConditionText || "";
    const noKV = NO_KEEPVAL_INVOICES.has(exc?.invoice || "");
    if (sc.includes("Project Code")) {
      if (OPEN_DOCUMENT_INVOICES.has(exc?.invoice || "")) {
        return { sectionTitle: SECTION_LABELS.correctFieldFormat, fields: [{ id: "warn", type: "alert" as const, variant: "warning" as const, text: ALERT_TEXT.openDocumentToResolve }], actions: [] };
      }
      return acctObjectWarning(SECTION_LABELS.correctFieldFormat);
    }
    const { field, comparator, value } = parseFieldCondition(sc);
    const current = exc.problematicValue || "—";
    const isPO = field === "PO Number";

    if (field === "Delivery Note") {
      const dnActions: ResolutionActionSpec[] = [
        { id: "save", title: "Correct value", description: "Provide the corrected value and reprocess", icon: CheckCircle, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["deliveryNotes"] },
        { id: "keepval", title: "Keep Current Value", description: "The captured value is correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
      ];
      return {
        sectionTitle: SECTION_LABELS.correctFieldFormat,
        noDefaultSelection: noKV ? true : undefined,
        fields: [
          { id: "deliveryNotes", type: "deliveryLineTable" as const, deliveryLines: SINGLE_LINE_DELIVERY_INVOICES.has(exc?.invoice || "") ? DELIVERY_LINES_BAD_1 : DELIVERY_LINES_BAD, showFor: ["save"] },
          { id: "note", type: "note" as const, label: FIELD_LABELS.resolutionNote, showFor: ["keepval"] },
        ],
        actions: noKV ? dnActions.filter((a) => a.id !== "keepval") : dnActions,
      };
    }

    if (field === "IBAN") {
      const useDropdown = IBAN_DROPDOWN_INVOICES.has(exc?.invoice || "");
      const bankAccounts = INVOICE_BANK_ACCOUNTS[exc?.invoice || ""] ?? [];
      const ibanActions: ResolutionActionSpec[] = [
        { id: "update", title: "Correct value", description: "Provide the corrected value and reprocess", icon: Landmark, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["iban"] },
        { id: "keepval", title: "Keep Current Value", description: "The captured value is correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
      ];
      return {
        sectionTitle: SECTION_LABELS.correctFieldFormat,
        noDefaultSelection: (useDropdown || noKV) ? undefined : undefined,
        fields: [
          useDropdown
            ? { id: "iban", type: "ibanDropdown" as const, bankAccounts, showFor: ["update"] }
            : { id: "iban", type: "ibanSearch" as const, showFor: ["update"] },
        ],
        actions: (useDropdown || noKV) ? ibanActions.filter((a) => a.id !== "keepval") : ibanActions,
      };
    }

    const expectedLabel = comparator === "Matches Regex Pattern"
      ? `Not matching the pattern ${value}`
      : `Matching the pattern ${value}`;
    const updateTitle = isPO ? "Update PO Reference" : "Correct Value";
    const correctionSpec: ResolutionSectionSpec = isPO
      ? { id: "po", type: "search", label: FIELD_LABELS.correctedValue, placeholder: "Search open purchase orders...", showFor: ["update"] }
      : { id: "value", type: "input", label: FIELD_LABELS.correctedValue, placeholder: `Enter ${field}...`, showFor: ["update"] };
    const allActions: ResolutionActionSpec[] = [
      { id: "update", title: updateTitle, description: "Enter a corrected value and reprocess", icon: CheckCircle, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedReprocess, requires: [isPO ? "po" : "value"] },
      { id: "keepval", title: "Keep Current Value", description: "The captured value is correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
    ];
    return {
      sectionTitle: SECTION_LABELS.correctFieldFormat,
      noDefaultSelection: noKV ? true : undefined,
      fields: [correctionSpec, { id: "note", type: "note" as const, label: FIELD_LABELS.resolutionNote, showFor: ["keepval"] }],
      actions: noKV ? allActions.filter((a) => a.id !== "keepval") : allActions,
    };
  },
  "Field Value Mismatch": (exc) => {
    const sc = exc.supportingConditionText || "";
    const noKV = NO_KEEPVAL_INVOICES.has(exc?.invoice || "");
    const { field, comparator, value } = parseFieldCondition(sc);
    const current = exc.problematicValue || "—";

    if (sc.includes("Project Code")) {
      if (OPEN_DOCUMENT_INVOICES.has(exc?.invoice || "")) {
        return { sectionTitle: SECTION_LABELS.resolveFieldMismatch, fields: [{ id: "warn", type: "alert" as const, variant: "warning" as const, text: ALERT_TEXT.openDocumentToResolve }], actions: [] };
      }
      return acctObjectWarning(SECTION_LABELS.resolveFieldMismatch);
    }

    if (field === "Delivery Note") {
      const useExisting = comparator === "Is Not Empty";
      const dnActions: ResolutionActionSpec[] = [
        { id: "save", title: "Correct value", description: "Provide the corrected value and reprocess", icon: CheckCircle, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["deliveryNotes"] },
        { id: "keepval", title: "Keep Current Value", description: "The captured value is correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
      ];
      return {
        sectionTitle: SECTION_LABELS.resolveFieldMismatch,
        noDefaultSelection: noKV ? true : undefined,
        fields: [
          { id: "deliveryNotes", type: "deliveryLineTable" as const, deliveryLines: SINGLE_LINE_DELIVERY_INVOICES.has(exc?.invoice || "") ? (useExisting ? DELIVERY_LINES_EXISTING_1 : DELIVERY_LINES_BAD_1) : (useExisting ? DELIVERY_LINES_EXISTING : DELIVERY_LINES_BAD), showFor: ["save"], allowPartial: useExisting },
          { id: "note", type: "note" as const, label: FIELD_LABELS.resolutionNote, showFor: ["keepval"] },
        ],
        actions: noKV ? dnActions.filter((a) => a.id !== "keepval") : dnActions,
      };
    }

    if (field === "IBAN") {
      const useDropdown = IBAN_DROPDOWN_INVOICES.has(exc?.invoice || "");
      const bankAccounts = INVOICE_BANK_ACCOUNTS[exc?.invoice || ""] ?? [];
      if (comparator === "Is Not Empty") {
        const ibanNotEmptyActions: ResolutionActionSpec[] = [
          { id: "delete", title: "Delete from Document", description: "Remove the captured value from the document header", icon: Ban, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedReprocess },
          { id: "keepval", title: "Keep Current Value", description: "The captured value is correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
        ];
        return {
          sectionTitle: SECTION_LABELS.resolveFieldMismatch,
          noDefaultSelection: (useDropdown || noKV) ? undefined : undefined,
          fields: [],
          actions: (useDropdown || noKV) ? ibanNotEmptyActions.filter((a) => a.id !== "keepval") : ibanNotEmptyActions,
        };
      }
      const ibanActions: ResolutionActionSpec[] = [
        { id: "update", title: "Correct value", description: "Provide the corrected value and reprocess", icon: Landmark, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["iban"] },
        { id: "keepval", title: "Keep Current Value", description: "The captured value is correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
      ];
      return {
        sectionTitle: SECTION_LABELS.resolveFieldMismatch,
        noDefaultSelection: (useDropdown || noKV) ? undefined : undefined,
        fields: [
          useDropdown
            ? { id: "iban", type: "ibanDropdown" as const, bankAccounts, showFor: ["update"] }
            : { id: "iban", type: "ibanSearch" as const, showFor: ["update"] },
        ],
        actions: (useDropdown || noKV) ? ibanActions.filter((a) => a.id !== "keepval") : ibanActions,
      };
    }

    const isPO = field === "PO Number";
    const isTaxID = field === "Supplier Tax ID";
    const isDocNum = field === "Document Number";

    if (!isPO && !isTaxID && !isDocNum) {
      // Generic fallback
      const expectedLabel = comparator === "Contains" ? `Must not contain ${value}`
        : comparator === "Does Not Contain" ? `Must contain ${value}`
        : comparator === "Is Not Empty" ? "Empty value expected"
        : "Expected value";
      const genericActions: ResolutionActionSpec[] = [
        { id: "apply", title: "Apply Expected Value", description: "Update the field to the configured expected value", icon: CheckCircle, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedReprocess },
        { id: "keepval", title: "Keep Current Value", description: "The captured value is correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
      ];
      return {
        sectionTitle: SECTION_LABELS.resolveFieldMismatch,
        noDefaultSelection: noKV ? true : undefined,
        fields: [],
        actions: noKV ? genericActions.filter((a) => a.id !== "keepval") : genericActions,
      };
    }

    const expectedLabel = comparator === "Is Not Empty" ? "Empty value expected"
      : comparator === "Contains" ? `Must not contain ${value}`
      : comparator === "Does Not Contain" ? `Must contain ${value}`
      : "Expected value";
    const rowLabel = isPO ? "Header PO number" : isTaxID ? "Supplier Tax ID" : "Document Number";
    const sectionFields: ResolutionSectionSpec[] = [];
    const actions: ResolutionActionSpec[] = [];

    if (isPO) {
      if (comparator === "Is Not Empty") {
        const poNotEmptyActions: ResolutionActionSpec[] = [
          { id: "delete_po", title: "Delete PO Number from Document", description: "Remove the PO number from the invoice header", icon: Ban, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedReprocess },
          { id: "keepval", title: "Keep Current Value", description: "The captured PO number is correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
        ];
        return {
          sectionTitle: SECTION_LABELS.resolveFieldMismatch,
          noDefaultSelection: noKV ? true : undefined,
          fields: [
            { id: "note", type: "note" as const, label: FIELD_LABELS.resolutionNote, showFor: ["keepval"] },
          ],
          actions: noKV ? poNotEmptyActions.filter((a) => a.id !== "keepval") : poNotEmptyActions,
        };
      } else {
        sectionFields.push({ id: "po", type: "search", label: FIELD_LABELS.correctedValue, placeholder: "Search open purchase orders...", showFor: ["update"] });
        actions.push({ id: "update", title: "Update PO Reference", description: "Replace the PO reference with a valid one", icon: Link2, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["po"] });
      }
    } else {
      const fieldLabel = isTaxID ? "Tax ID" : "Document Number";
      if (comparator === "Is Not Empty") {
        actions.push({ id: "delete", title: "Delete from Document", description: "Remove the captured value from the document header", icon: Ban, cta: CTA_LABELS.submit, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedReprocess });
      } else {
        sectionFields.push({ id: "value", type: "input", label: FIELD_LABELS.correctedValue, placeholder: `Enter ${fieldLabel}...`, showFor: ["update"] });
        actions.push({ id: "update", title: "Correct Value", description: "Enter a corrected value and reprocess", icon: CheckCircle, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["value"] });
      }
    }

    sectionFields.push({ id: "note", type: "note" as const, label: FIELD_LABELS.resolutionNote, showFor: ["keepval"] });
    actions.push({ id: "keepval", title: "Keep Current Value", description: "The captured value is correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] });
    const finalActions = noKV ? actions.filter((a) => a.id !== "keepval") : actions;
    const finalFields = noKV ? sectionFields.filter((f) => f.showFor?.includes("keepval") ? false : true) : sectionFields;
    return {
      sectionTitle: SECTION_LABELS.resolveFieldMismatch,
      noDefaultSelection: noKV ? true : undefined,
      fields: finalFields,
      actions: finalActions,
    };
  },
  "Supplier Identification Issue": (exc) => ({
    sectionTitle: SECTION_LABELS.supplierIdentification,
    fields: [
      { id: "cmp", type: "compare", cards: [
        { title: "Captured supplier", rows: [["Name", exc.vendor]] },
        { title: "Matched supplier", rows: [["Name", "Similar Supplier Limited"], ["Number", "V-77321"]] },
      ] },
      { id: "supplier", type: "search", label: "Supplier search", placeholder: "Search suppliers...", showFor: ["different"] },
    ],
    actions: [
      { id: "confirm", title: "Confirm Matched Supplier", description: "The matched supplier record is correct", icon: CheckCircle, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedContinue },
      { id: "different", title: "Select Different Supplier", description: "Match the document to another supplier record", icon: Search, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["supplier"] },
    ],
  }),
  "Supplier Issue": (exc) => {
    const sc = exc.supportingConditionText || "";
    const noKV = NO_KEEPVAL_INVOICES.has(exc?.invoice || "");
    if (sc.startsWith("Supplier Name")) {
      const supplierActions: ResolutionActionSpec[] = [
        { id: "correct", title: "Correct value", description: "Select the correct supplier from master data and reprocess", icon: CheckCircle, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["supplierPick"] },
        { id: "keepval", title: "Keep Current Value", description: "The supplier on the document is correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
      ];
      return {
        sectionTitle: SECTION_LABELS.supplierReview,
        fields: [
          { id: "supplierPick", type: "supplierSearch" as const, label: "Supplier", showFor: ["correct"] },
          { id: "note", type: "note" as const, label: FIELD_LABELS.resolutionNote, showFor: ["keepval"] },
        ],
        actions: noKV ? supplierActions.filter((a) => a.id !== "keepval") : supplierActions,
      };
    }
    return {
      sectionTitle: SECTION_LABELS.supplierReview,
      fields: [
        { id: "warn", type: "alert" as const, variant: "warning" as const, text: ALERT_TEXT.openDocumentToResolve },
      ],
      actions: [],
    };
  },
  "Document Context Mismatch": (exc) => {
    const sc = exc.supportingConditionText || "";
    const isNoResolution =
      sc.startsWith("Ship-To Country") ||
      sc.startsWith("ERP System") ||
      sc.startsWith("Document Type");
    if (isNoResolution) {
      return {
        sectionTitle: SECTION_LABELS.documentContextReview,
        fields: [
          { id: "warn", type: "alert" as const, variant: "warning" as const, text: ALERT_TEXT.openDocumentToResolve },
        ],
        actions: [],
      };
    }
    if (sc === "Source Is Not Empty") {
      return {
        sectionTitle: SECTION_LABELS.documentContextReview,
        fields: [
          { id: "warn", type: "alert" as const, variant: "warning" as const, text: ALERT_TEXT.openDocumentToResolve },
        ],
        actions: [],
      };
    }
    if (sc.startsWith("Source")) {
      return {
        sectionTitle: SECTION_LABELS.documentContextReview,
        fields: [
          { id: "source", type: "select" as const, label: FIELD_LABELS.correctedValue, options: ["Email Capture", "Portal Upload", "EDI", "Scan", "Manual Entry"], showFor: ["correct"] },
          { id: "note", type: "note" as const, label: FIELD_LABELS.resolutionNote, showFor: ["keepval"] },
        ],
        actions: [
          { id: "correct", title: "Correct value", description: "Provide the corrected value and reprocess", icon: CheckCircle, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["source"] },
          { id: "keepval", title: "Keep Current Value", description: "The captured value is correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
        ],
      };
    }
    if (sc.startsWith("Line Type")) {
      return {
        sectionTitle: SECTION_LABELS.documentContextReview,
        fields: [
          { id: "lineTypes", type: "lineTypeTable" as const, lineTypeLines: SINGLE_LINE_TYPE_INVOICES.has(exc?.invoice || "") ? LINE_TYPE_LINES_1 : LINE_TYPE_LINES, showFor: ["correct"] },
          { id: "note", type: "note" as const, label: FIELD_LABELS.resolutionNote, showFor: ["keepval"] },
        ],
        actions: [
          { id: "correct", title: "Correct value", description: "Select the correct line type for each affected line and reprocess", icon: CheckCircle, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["lineTypes"] },
          { id: "keepval", title: "Keep Current Value", description: "The captured line type values are correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
        ],
      };
    }
    return {
      sectionTitle: SECTION_LABELS.documentContextReview,
      fields: [
        { id: "cmp", type: "compare" as const, cards: [
          { title: "Current context", rows: [["Source", "Email Capture"], ["ERP Profile", "S4H-EU"], ["Document Type", "Invoice"], ["Supplier Country", "US"], ["Ship-To Country", "DE"]] as [string,string][] },
          { title: "Expected", rows: [["Supplier Country", "One of DE, FR, ES"]] as [string,string][] },
        ] },
        { id: "value", type: "input" as const, label: FIELD_LABELS.correctedValue, placeholder: "e.g. DE", showFor: ["correct"] },
      ],
      actions: [
        { id: "correct", title: "Correct Context", description: "Update the mismatched context field", icon: CheckCircle, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["value"] },
        { id: "accept", title: "Accept Current Context", description: "The captured context is correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
      ],
    };
  },
  "Date Out of Range": () => ({
    sectionTitle: SECTION_LABELS.dateReview,
    fields: [
      { id: "date", type: "date", label: FIELD_LABELS.correctedValue, showFor: ["correct"] },
    ],
    actions: [
      { id: "correct", title: "Update date", description: "Update the date and send the document for reprocessing.", icon: Calendar, cta: CTA_LABELS.submit, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["date"] },
      { id: "accept", title: "Accept Date", description: "The document date is correct as captured", icon: CheckCircle, cta: CTA_LABELS.submit, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
    ],
  }),
  "Line Item Structure Issue": () => ({
    sectionTitle: SECTION_LABELS.lineItemStructureReview,
    fields: [
      { id: "warn", type: "alert" as const, variant: "warning" as const, text: ALERT_TEXT.openDocumentToResolve },
    ],
    actions: [],
  }),
  "Multiple Conditions": () => ({
    sectionTitle: "Multiple Rule Violations",
    hideDocumentValue: true,
    fields: [
      { id: "warn", type: "alert" as const, variant: "warning" as const, text: ALERT_TEXT.openDocumentToResolve },
    ],
    actions: [],
  }),
  "UOM Mismatch": (exc) => {
    const noKV = NO_KEEPVAL_INVOICES.has(exc?.invoice || "");
    const uomActions: ResolutionActionSpec[] = [
      { id: "correct", title: "Correct value", description: "Select the correct UOM for each affected line item and reprocess", icon: CheckCircle, cta: CTA_LABELS.updateAndReprocess, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["uomLines"] },
      { id: "keepval", title: "Keep Current Value", description: "The current document UOM values are correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve" as const, toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
    ];
    return {
      sectionTitle: SECTION_LABELS.uomReview,
      hideDocumentValue: true,
      fields: [
        { id: "uomLines", type: "uomLineTable" as const, uomLines: SINGLE_UOM_INVOICES.has(exc?.invoice || "") ? UOM_LINES_1 : UOM_LINES, showFor: ["correct"] },
        { id: "note", type: "note" as const, label: FIELD_LABELS.resolutionNote, showFor: ["keepval"] },
      ],
      actions: noKV ? uomActions.filter((a) => a.id !== "keepval") : uomActions,
    };
  },
  "Payment Terms Issue": () => ({
    sectionTitle: SECTION_LABELS.paymentTermsReview,
    fields: [
      { id: "terms", type: "select", label: "Payment terms", options: ["Net 15", "Net 30", "Net 45", "Net 60", "2/10 Net 30"], showFor: ["different"] },
    ],
    actions: [
      { id: "applysupplier", title: "Apply Supplier Terms", description: "Use the supplier default payment terms (Net 30)", icon: CheckCircle, cta: CTA_LABELS.submit, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedReprocess },
      { id: "different", title: "Select Different Terms", description: "Choose specific payment terms for this document", icon: ListChecks, cta: CTA_LABELS.submit, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedReprocess, requires: ["terms"] },
      { id: "keepterms", title: "Keep Current Terms", description: "The document payment terms are correct", icon: ClipboardCheck, cta: CTA_LABELS.submit, outcome: "resolve", toastTitle: TOAST_LABELS.resolvedContinue, requires: ["note"] },
    ],
  }),
  "Data Quality Review": () => ({
    sectionTitle: SECTION_LABELS.manualReviewRequired,
    fields: [
      { id: "msg", type: "info", text: HELPER_TEXT.manualReview },
      { id: "note", type: "note", label: FIELD_LABELS.resolutionNote },
      { id: "owner", type: "select", label: FIELD_LABELS.reassignTo, options: OWNER_OPTIONS, showFor: ["reassign"] },
    ],
    actions: [
      { id: "reviewed", title: CTA_LABELS.markReviewed, description: "Review complete, resolve the exception", icon: CheckCircle, cta: CTA_LABELS.resolveIssue, outcome: "resolve", toastTitle: TOAST_LABELS.markedReviewed },
      { id: "reassign", title: CTA_LABELS.reassign, description: "Route the review to a different owner", icon: UserCog, cta: CTA_LABELS.resolveIssue, outcome: "reassign", toastTitle: TOAST_LABELS.reviewReassigned, requires: ["owner"] },
    ],
  }),
};

// "Duplicate Detected" uses the same resolution flow as "Suspected Duplicate"
exceptionResolutionConfig["Duplicate Detected"] = exceptionResolutionConfig["Suspected Duplicate"];

export const CATALOG_EXCEPTION_TYPES = new Set(Object.keys(exceptionResolutionConfig));

/** Shared validation: which visible fields an action requires, and whether each is satisfied. */
export function getVisibleFields(config: ResolutionPanelConfig, actionId: string): ResolutionSectionSpec[] {
  const visible = config.fields.filter((f) => !f.showFor || f.showFor.includes(actionId));
  const action = config.actions.find((a) => a.id === actionId);
  const needsNoteFallback = action?.requires?.includes("note") && !visible.some((f) => f.id === "note");
  return needsNoteFallback ? [...visible, NOTE_FALLBACK] : visible;
}

export function isRequirementMet(
  fieldId: string,
  fields: ResolutionSectionSpec[],
  values: Record<string, string>,
  checked: Record<string, boolean>,
): boolean {
  const field = fields.find((f) => f.id === fieldId);
  if (field?.type === "checklist") {
    return (field.items || []).every((_, i) => checked[`${fieldId}-${i}`]);
  }
  return !!values[fieldId]?.trim();
}

export function canSubmitAction(
  action: ResolutionActionSpec,
  fields: ResolutionSectionSpec[],
  values: Record<string, string>,
  checked: Record<string, boolean>,
): boolean {
  return (action.requires || []).every((req) => isRequirementMet(req, fields, values, checked));
}

/** Shared submission builder used by the panel's single submit handler. */
export function buildSubmission(action: ResolutionActionSpec, values: Record<string, string>): ResolutionSubmission {
  return {
    actionId: action.id,
    actionTitle: action.title,
    outcome: action.outcome,
    toastTitle: action.toastTitle,
    toastDescription: action.toastDescription,
    newOwner: action.newOwner || (action.outcome === "reassign" ? values["owner"] : undefined),
    note: values["note"],
    holdType: action.holdType || (action.outcome === "convert_hold" ? "Supplier Investigation" : undefined),
  };
}
