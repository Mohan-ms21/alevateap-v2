export type ERPStatus = "connected" | "not-connected" | "auth-error" | "syncing";

export interface ERPSystem {
  id: string;
  name: string;
  badge: string;
  badgeColor: string;
  status: ERPStatus;
  environment?: "Production" | "Sandbox";
  lastSync?: string;
  tenantId?: string;
  apiKey?: string;
  apiBaseUrl?: string;
  webhookUrl?: string;
  webhookSecret?: string;
  health?: {
    recordsToday: number;
    successRate7d: number;
    lastError: string;
    avgLatency: string;
    inboundStatus: "receiving" | "idle" | "error";
    inboundLastPing: string;
    outboundStatus: "delivering" | "idle" | "error";
    outboundLastDelivery: string;
    overallStatus: "healthy" | "degraded" | "error" | "no-data";
  };
}

export const ERP_BADGE_COLORS: Record<string, string> = {
  SAP: "#0070F2",
  Oracle: "#C74634",
  MS: "#107C10",
  NS: "#00B4D8",
  Infor: "#4F46E5",
  Odoo: "#E97B2D",
  Custom: "#6B7280",
};

export const standardERPs: ERPSystem[] = [
  {
    id: "sap-s4hana",
    name: "SAP S/4HANA",
    badge: "SAP",
    badgeColor: ERP_BADGE_COLORS.SAP,
    status: "connected",
    environment: "Production",
    lastSync: "Today, 09:12 AM",
    tenantId: "acme-corp-001",
    apiKey: "ak_live_xK9mP2vL8nQ4rT6wY1zA3bC5dE7fG",
    apiBaseUrl: "https://api.alevateap.com/v2/inbound/acme-corp-001",
    webhookUrl: "https://middleware.acmecorp.com/alevate/approved",
    webhookSecret: "whsec_7kR3mN9pQ2sT5vX8yA1cE4fG6hJ",
    health: {
      recordsToday: 2847,
      successRate7d: 98.2,
      lastError: "2 hours ago",
      avgLatency: "340ms",
      inboundStatus: "receiving",
      inboundLastPing: "9 min ago",
      outboundStatus: "delivering",
      outboundLastDelivery: "1 hour ago",
      overallStatus: "healthy",
    },
  },
  {
    id: "sap-ecc",
    name: "SAP ECC",
    badge: "SAP",
    badgeColor: ERP_BADGE_COLORS.SAP,
    status: "not-connected",
  },
  {
    id: "oracle-fusion",
    name: "Oracle Fusion",
    badge: "Oracle",
    badgeColor: ERP_BADGE_COLORS.Oracle,
    status: "not-connected",
  },
  {
    id: "ms-d365",
    name: "Microsoft D365",
    badge: "MS",
    badgeColor: ERP_BADGE_COLORS.MS,
    status: "not-connected",
  },
  {
    id: "netsuite",
    name: "NetSuite",
    badge: "NS",
    badgeColor: ERP_BADGE_COLORS.NS,
    status: "not-connected",
  },
  {
    id: "infor",
    name: "Infor LN/M3",
    badge: "Infor",
    badgeColor: ERP_BADGE_COLORS.Infor,
    status: "not-connected",
  },
  {
    id: "odoo",
    name: "Odoo",
    badge: "Odoo",
    badgeColor: ERP_BADGE_COLORS.Odoo,
    status: "not-connected",
  },
];

export interface SyncHistoryEntry {
  id: string;
  time: string;
  erp: string;
  erpBadge: string;
  direction: "inbound" | "outbound";
  dataType: string;
  records: number;
  status: "success" | "partial" | "failed";
  duration: string | null;
  errors: number;
  ref?: string;
}

export const mockSyncHistory: SyncHistoryEntry[] = [
  { id: "sh-1", time: "Today 09:12", erp: "SAP S/4HANA", erpBadge: "SAP", direction: "inbound", dataType: "GL Accounts", records: 1247, status: "success", duration: "1.2s", errors: 0 },
  { id: "sh-2", time: "Today 09:12", erp: "SAP S/4HANA", erpBadge: "SAP", direction: "inbound", dataType: "Suppliers", records: 47, status: "success", duration: "0.4s", errors: 0 },
  { id: "sh-3", time: "Today 09:00", erp: "SAP S/4HANA", erpBadge: "SAP", direction: "inbound", dataType: "Profit Centers", records: 156, status: "partial", duration: "0.8s", errors: 1 },
  { id: "sh-4", time: "Today 08:00", erp: "SAP S/4HANA", erpBadge: "SAP", direction: "outbound", dataType: "Invoice Approved", records: 1, status: "success", duration: "142ms", errors: 0, ref: "INV-0892" },
  { id: "sh-5", time: "Yesterday", erp: "SAP S/4HANA", erpBadge: "SAP", direction: "inbound", dataType: "WBS Elements", records: 891, status: "partial", duration: "2.1s", errors: 2 },
  { id: "sh-6", time: "Yesterday", erp: "SAP S/4HANA", erpBadge: "SAP", direction: "outbound", dataType: "Invoice Approved", records: 1, status: "failed", duration: null, errors: 0, ref: "INV-0891" },
];

export type ErrorCategory = "schema" | "validation" | "unmapped" | "delivery" | "auth";

export interface ErrorLogEntry {
  id: string;
  timestamp: string;
  erp: string;
  erpBadge: string;
  dataType: string;
  category: ErrorCategory;
  message: string;
  suggestedFix: string;
  resolved: boolean;
}

export const ERROR_CATEGORY_CONFIG: Record<ErrorCategory, { label: string; color: string; bgClass: string }> = {
  schema: { label: "Schema Error", color: "text-red-700 dark:text-red-400", bgClass: "bg-red-100 dark:bg-red-900/30" },
  validation: { label: "Validation Error", color: "text-amber-700 dark:text-amber-400", bgClass: "bg-amber-100 dark:bg-amber-900/30" },
  unmapped: { label: "Unmapped Code", color: "text-amber-700 dark:text-amber-400", bgClass: "bg-amber-100 dark:bg-amber-900/30" },
  delivery: { label: "Delivery Failed", color: "text-red-700 dark:text-red-400", bgClass: "bg-red-100 dark:bg-red-900/30" },
  auth: { label: "Auth Error", color: "text-red-700 dark:text-red-400", bgClass: "bg-red-100 dark:bg-red-900/30" },
};

export const mockErrorLog: ErrorLogEntry[] = [
  {
    id: "err-1",
    timestamp: "Today 09:00",
    erp: "SAP S/4HANA",
    erpBadge: "SAP",
    dataType: "Profit Centers",
    category: "schema",
    message: "Field 'taxCode' is required but was not sent",
    suggestedFix: "Add the 'taxCode' field to your ERP mapping configuration.",
    resolved: false,
  },
  {
    id: "err-2",
    timestamp: "Yesterday",
    erp: "SAP S/4HANA",
    erpBadge: "SAP",
    dataType: "WBS Elements",
    category: "unmapped",
    message: "Payment method code 'C' was not recognized",
    suggestedFix: "Update your field mapping to use one of: ACH, SEPA, CHECK, WIRE.",
    resolved: false,
  },
  {
    id: "err-3",
    timestamp: "Yesterday",
    erp: "SAP S/4HANA",
    erpBadge: "SAP",
    dataType: "WBS Elements",
    category: "validation",
    message: "WBS element 'PRJ-001.2.5' has expired Valid To date",
    suggestedFix: "Exclude expired WBS elements using Import Filters, or update the record in SAP.",
    resolved: false,
  },
  {
    id: "err-4",
    timestamp: "Yesterday",
    erp: "SAP S/4HANA",
    erpBadge: "SAP",
    dataType: "Invoice Approved",
    category: "delivery",
    message: "Webhook endpoint returned HTTP 502",
    suggestedFix: "Check that your middleware server is running and accessible.",
    resolved: false,
  },
];

export interface FilterRule {
  id: string;
  type: "include" | "exclude";
  field: string;
  condition: string;
  value: string | null;
}

export const DATA_TYPES = [
  "Suppliers",
  "Purchase Orders",
  "GL Accounts",
  "Cost Centers",
  "Profit Centers",
  "Internal Orders",
  "WBS Elements",
  "Tax Codes",
  "Currencies",
  "Payment Methods",
  "Payment Terms",
  "Entities",
] as const;

export type DataType = typeof DATA_TYPES[number];

export interface FilterFieldDef {
  field: string;
  conditions: string[];
  valueType: "text" | "enum" | "boolean" | "number" | "date" | "list";
  enumValues?: string[];
}

export const FILTER_FIELDS: Record<string, FilterFieldDef[]> = {
  Suppliers: [
    { field: "Vendor Status", conditions: ["is", "is not"], valueType: "enum", enumValues: ["Active", "Blocked", "Marked for Deletion"] },
    { field: "Account Group", conditions: ["is", "is not", "starts with", "contains"], valueType: "text" },
    { field: "Vendor Number", conditions: ["starts with", "ends with", "is between", "is in list"], valueType: "text" },
    { field: "Country", conditions: ["is", "is not"], valueType: "text" },
    { field: "Company Code", conditions: ["is", "is not", "is in list"], valueType: "text" },
    { field: "One-Time Vendor", conditions: ["is true", "is false"], valueType: "boolean" },
    { field: "WHT Subject", conditions: ["is true", "is false"], valueType: "boolean" },
  ],
  "Purchase Orders": [
    { field: "PO Number", conditions: ["starts with", "ends with", "contains", "is between"], valueType: "text" },
    { field: "PO Date", conditions: ["is after", "is before", "is between"], valueType: "date" },
    { field: "PO Type", conditions: ["is", "is not"], valueType: "enum", enumValues: ["Standard", "Blanket", "Service", "Contract", "Capital", "Return"] },
    { field: "Status", conditions: ["is", "is not"], valueType: "enum", enumValues: ["Open", "Partially Matched", "Closed", "Cancelled", "Blocked"] },
    { field: "Company Code", conditions: ["is", "is not", "is in list"], valueType: "text" },
    { field: "Plant", conditions: ["is", "is not", "is in list"], valueType: "text" },
    { field: "Purchasing Org", conditions: ["is", "is not", "is in list"], valueType: "text" },
    { field: "Net Value", conditions: ["is greater than", "is less than", "is between"], valueType: "number" },
    { field: "Created By", conditions: ["is", "contains"], valueType: "text" },
  ],
  "GL Accounts": [
    { field: "Account Number", conditions: ["starts with", "ends with", "is between", "is in list"], valueType: "text" },
    { field: "Account Type", conditions: ["is", "is not"], valueType: "enum", enumValues: ["P&L", "Balance Sheet", "Cost Element"] },
    { field: "Status", conditions: ["is"], valueType: "enum", enumValues: ["Active", "Blocked", "Expired"] },
    { field: "Is Control Account", conditions: ["is true", "is false"], valueType: "boolean" },
    { field: "Company Code", conditions: ["is", "is not", "is in list"], valueType: "text" },
  ],
  "Cost Centers": [
    { field: "Cost Center Code", conditions: ["starts with", "contains", "is between", "is in list"], valueType: "text" },
    { field: "Department", conditions: ["contains", "is"], valueType: "text" },
    { field: "Status", conditions: ["is", "is not"], valueType: "enum", enumValues: ["Active", "Inactive"] },
    { field: "Controlling Area", conditions: ["is", "is not"], valueType: "text" },
    { field: "Valid To Date", conditions: ["is after"], valueType: "date" },
  ],
  "Internal Orders": [
    { field: "Order Number", conditions: ["starts with", "ends with", "is between", "is in list"], valueType: "text" },
    { field: "Order Type", conditions: ["is", "is not"], valueType: "text" },
    { field: "Status", conditions: ["is", "is not"], valueType: "enum", enumValues: ["Active", "Completed", "Closed"] },
    { field: "Company Code", conditions: ["is", "is not"], valueType: "text" },
  ],
  "WBS Elements": [
    { field: "WBS Code", conditions: ["starts with", "contains"], valueType: "text" },
    { field: "Project Status", conditions: ["is", "is not"], valueType: "enum", enumValues: ["Active", "Completed", "Closed"] },
    { field: "Is Statistical", conditions: ["is true", "is false"], valueType: "boolean" },
    { field: "Company Code", conditions: ["is", "is not"], valueType: "text" },
  ],
  "Tax Codes": [
    { field: "Status", conditions: ["is"], valueType: "enum", enumValues: ["Active", "Inactive"] },
    { field: "Company Code", conditions: ["is", "is not"], valueType: "text" },
  ],
  Currencies: [
    { field: "Status", conditions: ["is"], valueType: "enum", enumValues: ["Active", "Inactive"] },
  ],
  "Payment Methods": [
    { field: "Status", conditions: ["is"], valueType: "enum", enumValues: ["Active", "Inactive"] },
    { field: "Company Code", conditions: ["is", "is not"], valueType: "text" },
  ],
  "Payment Terms": [
    { field: "Status", conditions: ["is"], valueType: "enum", enumValues: ["Active", "Inactive"] },
  ],
  Entities: [
    { field: "Status", conditions: ["is"], valueType: "enum", enumValues: ["Active", "Inactive"] },
  ],
  "Profit Centers": [
    { field: "Status", conditions: ["is", "is not"], valueType: "enum", enumValues: ["Active", "Inactive"] },
    { field: "Company Code", conditions: ["is", "is not"], valueType: "text" },
  ],
};

export const SUGGESTED_FILTERS: Record<string, FilterRule[]> = {
  Suppliers: [
    { id: "sf-1", type: "exclude", field: "Vendor Status", condition: "is", value: "Blocked" },
    { id: "sf-2", type: "exclude", field: "One-Time Vendor", condition: "is true", value: null },
  ],
  "Purchase Orders": [
    { id: "sf-3", type: "exclude", field: "Status", condition: "is", value: "Cancelled" },
    { id: "sf-4", type: "include", field: "PO Date", condition: "is after", value: "2022-01-01" },
  ],
  "GL Accounts": [
    { id: "sf-5", type: "exclude", field: "Status", condition: "is", value: "Blocked" },
    { id: "sf-6", type: "exclude", field: "Status", condition: "is", value: "Expired" },
    { id: "sf-7", type: "exclude", field: "Is Control Account", condition: "is true", value: null },
  ],
  "Cost Centers": [
    { id: "sf-8", type: "exclude", field: "Status", condition: "is", value: "Inactive" },
  ],
  "WBS Elements": [
    { id: "sf-9", type: "exclude", field: "Is Statistical", condition: "is true", value: null },
  ],
};

export const mockActiveFilters: Record<string, FilterRule[]> = {
  Suppliers: [
    { id: "af-1", type: "exclude", field: "Vendor Status", condition: "is", value: "Blocked" },
    { id: "af-2", type: "exclude", field: "One-Time Vendor", condition: "is true", value: null },
  ],
  "Purchase Orders": [
    { id: "af-3", type: "exclude", field: "Status", condition: "is", value: "Cancelled" },
    { id: "af-4", type: "include", field: "PO Date", condition: "is after", value: "2022-01-01" },
  ],
  "GL Accounts": [
    { id: "af-5", type: "exclude", field: "Status", condition: "is", value: "Blocked" },
    { id: "af-6", type: "exclude", field: "Status", condition: "is", value: "Expired" },
    { id: "af-7", type: "exclude", field: "Is Control Account", condition: "is true", value: null },
  ],
};

export const FILTER_PREVIEW_COUNTS: Record<string, { total: number; imported: number; excluded: number }> = {
  Suppliers: { total: 47, imported: 44, excluded: 3 },
  "Purchase Orders": { total: 2340, imported: 2156, excluded: 184 },
  "GL Accounts": { total: 1247, imported: 1189, excluded: 58 },
  "Cost Centers": { total: 312, imported: 298, excluded: 14 },
  "Profit Centers": { total: 156, imported: 156, excluded: 0 },
  "Internal Orders": { total: 89, imported: 89, excluded: 0 },
  "WBS Elements": { total: 891, imported: 867, excluded: 24 },
  "Tax Codes": { total: 34, imported: 34, excluded: 0 },
  Currencies: { total: 12, imported: 12, excluded: 0 },
  "Payment Methods": { total: 8, imported: 8, excluded: 0 },
  "Payment Terms": { total: 15, imported: 15, excluded: 0 },
  Entities: { total: 7, imported: 7, excluded: 0 },
};

export const MOCK_ENTITIES_IN_SCOPE = [
  { code: "US01", name: "Acme Corp US HQ", erp: "SAP", selected: true },
  { code: "US02", name: "Acme Corp US West", erp: "SAP", selected: true },
  { code: "UK01", name: "Acme Corp UK Ltd", erp: "Oracle", selected: true },
  { code: "DE01", name: "Acme GmbH Germany", erp: "SAP", selected: true },
  { code: "CA01", name: "Acme Canada Ltd", erp: "SAP", selected: true },
  { code: "SG01", name: "Acme Singapore Pte Ltd", erp: "NetSuite", selected: true },
];

export interface FieldMappingTemplate {
  id: string;
  erpName: string;
  badge: string;
  badgeColor: string;
  dataTypes: string;
  updatedDate: string;
}

export const fieldMappingTemplates: FieldMappingTemplate[] = [
  { id: "fmt-1", erpName: "SAP S/4HANA", badge: "SAP", badgeColor: ERP_BADGE_COLORS.SAP, dataTypes: "12 data types", updatedDate: "Mar 2026" },
  { id: "fmt-2", erpName: "Oracle Fusion", badge: "Oracle", badgeColor: ERP_BADGE_COLORS.Oracle, dataTypes: "12 data types", updatedDate: "Mar 2026" },
  { id: "fmt-3", erpName: "Microsoft D365", badge: "MS", badgeColor: ERP_BADGE_COLORS.MS, dataTypes: "12 data types", updatedDate: "Feb 2026" },
  { id: "fmt-4", erpName: "NetSuite", badge: "NS", badgeColor: ERP_BADGE_COLORS.NS, dataTypes: "12 data types", updatedDate: "Feb 2026" },
  { id: "fmt-5", erpName: "Generic ERP", badge: "GEN", badgeColor: ERP_BADGE_COLORS.Custom, dataTypes: "All Alevate fields with descriptions and formats", updatedDate: "Mar 2026" },
];

export const WEBHOOK_EVENTS = [
  { id: "invoice-approved", label: "Invoice Approved", locked: true, enabled: true },
  { id: "credit-note-approved", label: "Credit Note Approved", locked: true, enabled: true },
  { id: "invoice-rejected", label: "Invoice Rejected", locked: false, enabled: false },
  { id: "invoice-cancelled", label: "Invoice Cancelled", locked: false, enabled: false },
  { id: "down-payment-approved", label: "Down Payment Approved", locked: false, enabled: false },
];
