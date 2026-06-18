export type ERPProfileStatus = "Active" | "Setup Required" | "Warning" | "Error" | "Disabled";
export type ERPDirection = "Master Data Import" | "Invoice Posting" | "Both";
export type ERPEnvironment = "Production" | "Sandbox";

export interface ERPProfile {
  id: string;
  name: string;
  erpCategory: string;
  integrationMethod: string;
  direction: ERPDirection;
  environment: ERPEnvironment;
  status: ERPProfileStatus;
  lastActivity: string;
  middlewareName?: string;
  companyCodes?: string[];
}

export interface EntityInScope {
  code: string;
  name: string;
  erpProfile: string;
  currency: string;
  active: boolean;
}

export interface ActivityEntry {
  id: string;
  time: string;
  erpProfile: string;
  direction: "Inbound" | "Outbound" | "Status Callback";
  apiEvent: string;
  records: number | null;
  status: "Success" | "Partial" | "Failed";
  duration: string | null;
  ref?: string;
  errorSummary?: string;
  suggestedFix?: string;
}

export const ERP_CATEGORY_COLORS: Record<string, string> = {
  "SAP": "#0070F2",
  "Microsoft Dynamics": "#107C10",
  "Oracle": "#C74634",
  "NetSuite": "#00B4D8",
  "Infor": "#4F46E5",
  "Workday": "#F36D21",
  "Sage": "#00DC82",
  "Odoo": "#E97B2D",
  "Generic ERP": "#6B7280",
  "Middleware / iPaaS": "#8B5CF6",
  "Other": "#6B7280",
};

export const ERP_CATEGORY_BADGE: Record<string, string> = {
  "SAP": "SAP",
  "Microsoft Dynamics": "MS",
  "Oracle": "ORA",
  "NetSuite": "NS",
  "Infor": "INF",
  "Workday": "WD",
  "Sage": "SGE",
  "Odoo": "ODO",
  "Generic ERP": "GEN",
  "Middleware / iPaaS": "MID",
  "Other": "OTH",
};

export const ERP_CATEGORIES = [
  "SAP",
  "Microsoft Dynamics",
  "Oracle",
  "NetSuite",
  "Infor",
  "Workday",
  "Sage",
  "Odoo",
  "Generic ERP",
  "Middleware / iPaaS",
  "Other",
];

export const INTEGRATION_METHODS = [
  "Direct API",
  "Middleware / iPaaS",
  "ERP Extension",
  "Custom Integration",
];

export const mockERPProfiles: ERPProfile[] = [
  {
    id: "erp-1",
    name: "SAP S/4HANA Production",
    erpCategory: "SAP",
    integrationMethod: "Middleware / iPaaS",
    direction: "Both",
    environment: "Production",
    status: "Active",
    lastActivity: "Today 09:12",
    middlewareName: "SAP CPI",
    companyCodes: ["US01", "DE01"],
  },
  {
    id: "erp-2",
    name: "Microsoft D365 Canada",
    erpCategory: "Microsoft Dynamics",
    integrationMethod: "Direct API",
    direction: "Invoice Posting",
    environment: "Sandbox",
    status: "Setup Required",
    lastActivity: "Not yet tested",
    companyCodes: ["CA01"],
  },
  {
    id: "erp-3",
    name: "Oracle Fusion EMEA",
    erpCategory: "Oracle",
    integrationMethod: "Middleware / iPaaS",
    direction: "Master Data Import",
    environment: "Production",
    status: "Warning",
    lastActivity: "Yesterday 16:40",
    middlewareName: "Boomi",
    companyCodes: ["DE01", "UK01"],
  },
];

export const mockEntities: EntityInScope[] = [
  { code: "US01", name: "Acme Corp US HQ", erpProfile: "SAP S/4HANA Production", currency: "USD", active: true },
  { code: "CA01", name: "Acme Canada Ltd", erpProfile: "Microsoft D365 Canada", currency: "CAD", active: true },
  { code: "DE01", name: "Acme GmbH Germany", erpProfile: "Oracle Fusion EMEA", currency: "EUR", active: true },
  { code: "UK01", name: "Acme UK Ltd", erpProfile: "Oracle Fusion EMEA", currency: "GBP", active: true },
];

export const DATA_OBJECTS = [
  { name: "Suppliers", direction: "Import to Alevate AP", requiredFor: "Invoice Processing", status: "Active", lastImported: "Today 09:12" },
  { name: "Company Codes / Entities", direction: "Import to Alevate AP", requiredFor: "Scoping & Routing", status: "Active", lastImported: "Today 09:12" },
  { name: "GL Accounts", direction: "Import to Alevate AP", requiredFor: "Coding & Allocation", status: "Active", lastImported: "Today 09:12" },
  { name: "Cost Centers", direction: "Import to Alevate AP", requiredFor: "Coding & Allocation", status: "Active", lastImported: "Today 09:12" },
  { name: "Profit Centers", direction: "Import to Alevate AP", requiredFor: "Coding & Allocation", status: "Partial", lastImported: "Today 09:00" },
  { name: "Projects / WBS", direction: "Import to Alevate AP", requiredFor: "Coding & Allocation", status: "Active", lastImported: "Yesterday" },
  { name: "Internal Orders", direction: "Import to Alevate AP", requiredFor: "Coding & Allocation", status: "Active", lastImported: "Yesterday" },
  { name: "Tax Codes", direction: "Import to Alevate AP", requiredFor: "Tax Compliance", status: "Active", lastImported: "Today 09:12" },
  { name: "Payment Terms", direction: "Import to Alevate AP", requiredFor: "Payment Scheduling", status: "Active", lastImported: "Today 09:12" },
  { name: "Payment Methods", direction: "Import to Alevate AP", requiredFor: "Payment Scheduling", status: "Active", lastImported: "Today 09:12" },
  { name: "Currencies", direction: "Import to Alevate AP", requiredFor: "Multi-currency", status: "Active", lastImported: "Today 09:12" },
  { name: "Purchase Orders", direction: "Used for Matching", requiredFor: "PO Matching", status: "Active", lastImported: "Today 09:12" },
  { name: "Goods Receipts", direction: "Used for Matching", requiredFor: "3-Way Match", status: "Active", lastImported: "Today 09:00" },
];

export const MAPPING_TEMPLATES = [
  { id: "tpl-1", name: "Generic OpenAPI Mapping Guide", description: "Full Alevate AP field schema with types, formats, and validation rules", type: "Guide" },
  { id: "tpl-2", name: "Supplier Payload Template", description: "Required and optional fields for supplier master data import", type: "Payload" },
  { id: "tpl-3", name: "Purchase Order Payload Template", description: "PO header and line item fields for PO matching", type: "Payload" },
  { id: "tpl-4", name: "Invoice Posting Payload Template", description: "Approved invoice payload structure for ERP write-back", type: "Payload" },
  { id: "tpl-5", name: "ERP Posting Status Payload Template", description: "Status callback payload for posting confirmation and document numbers", type: "Payload" },
];

export const mockActivity: ActivityEntry[] = [
  { id: "act-1", time: "Today 09:12", erpProfile: "SAP S/4HANA Production", direction: "Inbound", apiEvent: "Suppliers Import", records: 47, status: "Success", duration: "0.4s" },
  { id: "act-2", time: "Today 09:12", erpProfile: "SAP S/4HANA Production", direction: "Inbound", apiEvent: "GL Accounts Import", records: 1247, status: "Success", duration: "1.2s" },
  { id: "act-3", time: "Today 09:00", erpProfile: "SAP S/4HANA Production", direction: "Inbound", apiEvent: "Profit Centers Import", records: 156, status: "Partial", duration: "0.8s", errorSummary: "Field 'taxCode' is required but was not sent", suggestedFix: "Add the 'taxCode' field to your ERP mapping configuration." },
  { id: "act-4", time: "Today 08:00", erpProfile: "SAP S/4HANA Production", direction: "Outbound", apiEvent: "Invoice Approved Payload", records: 1, status: "Success", duration: "142ms", ref: "INV-0892" },
  { id: "act-5", time: "Yesterday 16:40", erpProfile: "Oracle Fusion EMEA", direction: "Status Callback", apiEvent: "Posting Failed", records: 1, status: "Failed", duration: null, errorSummary: "Webhook endpoint returned HTTP 502", suggestedFix: "Check that your middleware server is running and accessible." },
  { id: "act-6", time: "Yesterday", erpProfile: "SAP S/4HANA Production", direction: "Inbound", apiEvent: "WBS Elements Import", records: 891, status: "Partial", duration: "2.1s", errorSummary: "WBS element 'PRJ-001.2.5' has expired Valid To date", suggestedFix: "Exclude expired WBS elements from your middleware filter." },
];

// Kept for backward compat (unused in new design)
export type ERPStatus = "connected" | "not-connected" | "auth-error" | "syncing";
export interface ERPSystem { id: string; name: string; badge: string; badgeColor: string; status: ERPStatus; }
export const standardERPs: ERPSystem[] = [];
export const ERP_BADGE_COLORS: Record<string, string> = ERP_CATEGORY_COLORS;
export const mockSyncHistory: unknown[] = [];
export const mockErrorLog: unknown[] = [];
export const mockActiveFilters: Record<string, unknown[]> = {};
export const fieldMappingTemplates: unknown[] = [];
export const WEBHOOK_EVENTS: unknown[] = [];
export const DATA_TYPES: string[] = [];
export const FILTER_FIELDS: Record<string, unknown[]> = {};
export const FILTER_PREVIEW_COUNTS: Record<string, unknown> = {};
export const SUGGESTED_FILTERS: Record<string, unknown[]> = {};
export const MOCK_ENTITIES_IN_SCOPE: unknown[] = [];
export const ERROR_CATEGORY_CONFIG: Record<string, unknown> = {};
export type FilterRule = { id: string; type: string; field: string; condition: string; value: string | null };
export type DataType = string;
export type SyncHistoryEntry = { id: string };
export type ErrorLogEntry = { id: string };
