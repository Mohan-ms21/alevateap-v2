export type ERPStatus = "connected" | "not_connected" | "coming_soon";
export type IntegrationMethod = "prebuilt_connector" | "api_integration" | "coming_soon";

export interface OAuthStatus {
  valid: boolean;
  expiresInMin: number | null;
  authorisedBy: string;
  authorisedOn: string;
}

export interface SAPDetails {
  host: string;
  communicationArrangement: string;
  client: string;
}

export interface BCDetails {
  tenantId: string;
  environment: string;
  company: string;
}

export interface ConnectorScopeItem {
  dataType: string;
  apiName: string;
  authorised: boolean;
}

export interface HealthData {
  overallStatus: "healthy" | "degraded" | "error" | "no_data";
  recordsToday: number;
  successRate7d: number;
  recordsFailedToday: number;
  avgProcessingTime: string;
  consecutiveFailures: number;
  lastPostingError?: string;
}

export interface ERPSystem {
  id: string;
  name: string;
  subLabel?: string | null;
  badge: string;
  badgeColor: string;
  method: IntegrationMethod;
  status: ERPStatus;
  lastSync?: string;
  oauthStatus?: OAuthStatus;
  sapDetails?: SAPDetails;
  bcDetails?: BCDetails;
  connectorScope?: ConnectorScopeItem[];
  tenantId?: string;
  apiKey?: string;
  apiBaseUrl?: string;
  syncTriggerUrl?: string;
  webhookUrl?: string;
  webhookSecret?: string;
  health?: HealthData;
}

export const ERP_BADGE_COLORS: Record<string, string> = {
  SAP: "#0070F2",
  Oracle: "#C74634",
  MS: "#107C10",
  BC: "#2C7BE5",
  NS: "#009EDB",
  Infor: "#4F46E5",
  Odoo: "#F97316",
  Custom: "#6B7280",
};

export const SAP_CONNECTOR_SCOPE: ConnectorScopeItem[] = [
  { dataType: "Business Partner (Supplier)", apiName: "SupplierBasicData, BankData", authorised: true },
  { dataType: "Purchase Order", apiName: "PurchaseOrderService", authorised: true },
  { dataType: "GL Account", apiName: "ChartOfAccountsService", authorised: true },
  { dataType: "Cost Centre", apiName: "CostCentreService", authorised: true },
  { dataType: "Profit Centre", apiName: "ProfitCentreService", authorised: true },
  { dataType: "Internal Order", apiName: "ControllingOrderService", authorised: false },
  { dataType: "WBS Element", apiName: "ProjectElementService", authorised: false },
  { dataType: "Company Code", apiName: "CompanyCodeService", authorised: true },
  { dataType: "Tax Code", apiName: "TaxCodeService", authorised: true },
];

export const BC_CONNECTOR_SCOPE: ConnectorScopeItem[] = [
  { dataType: "Vendors", apiName: "/vendors", authorised: true },
  { dataType: "Purchase Orders", apiName: "/purchaseOrders", authorised: true },
  { dataType: "G/L Accounts", apiName: "/accounts", authorised: true },
  { dataType: "Dimensions / Cost Centres", apiName: "/dimensions, /dimensionValues", authorised: true },
  { dataType: "Companies", apiName: "/companies", authorised: true },
  { dataType: "Tax Groups", apiName: "/taxGroups", authorised: true },
  { dataType: "Payment Terms", apiName: "/paymentTerms", authorised: true },
  { dataType: "Payment Methods", apiName: "/paymentMethods", authorised: true },
  { dataType: "Currencies", apiName: "/currencies", authorised: true },
  { dataType: "Purchase Receipts", apiName: "/purchaseReceipts", authorised: false },
];

export const standardERPs: ERPSystem[] = [
  {
    id: "sap-s4-cloud-public",
    name: "SAP S/4HANA",
    subLabel: "Cloud — Public Edition",
    badge: "SAP",
    badgeColor: ERP_BADGE_COLORS.SAP,
    method: "prebuilt_connector",
    status: "connected",
    lastSync: "Today, 09:12 AM",
    oauthStatus: { valid: true, expiresInMin: 47, authorisedBy: "Mohanraja Sivakumar", authorisedOn: "Mar 1, 2026" },
    sapDetails: { host: "https://acme.s4hana.cloud.sap", communicationArrangement: "COM_AP_ALEVATE_001", client: "100" },
    connectorScope: SAP_CONNECTOR_SCOPE,
    health: { overallStatus: "healthy", recordsToday: 2847, successRate7d: 98.2, recordsFailedToday: 12, avgProcessingTime: "48ms", consecutiveFailures: 0 },
  },
  {
    id: "sap-s4-cloud-private",
    name: "SAP S/4HANA",
    subLabel: "Cloud — Private Edition",
    badge: "SAP",
    badgeColor: ERP_BADGE_COLORS.SAP,
    method: "api_integration",
    status: "not_connected",
  },
  {
    id: "sap-s4-onprem",
    name: "SAP S/4HANA",
    subLabel: "On-Premise",
    badge: "SAP",
    badgeColor: ERP_BADGE_COLORS.SAP,
    method: "api_integration",
    status: "not_connected",
  },
  {
    id: "sap-ecc",
    name: "SAP ECC",
    subLabel: "On-Premise",
    badge: "SAP",
    badgeColor: ERP_BADGE_COLORS.SAP,
    method: "api_integration",
    status: "not_connected",
  },
  {
    id: "oracle",
    name: "Oracle Fusion",
    subLabel: null,
    badge: "Oracle",
    badgeColor: ERP_BADGE_COLORS.Oracle,
    method: "api_integration",
    status: "connected",
    lastSync: "Today, 08:30 AM",
    tenantId: "acme-oracle-001",
    apiKey: "ak_live_oR7kP3xL9mQ2nT5wY8zA1bC",
    apiBaseUrl: "https://api.alevateap.com/v2/inbound/acme-oracle",
    syncTriggerUrl: "https://middleware.acmecorp.com/trigger-oracle-sync",
    webhookUrl: "https://middleware.acmecorp.com/alevate/invoice-approved",
    webhookSecret: "whsec_7kR3mN9pQ2sT5vX8yA1cE4fG6hJ",
    health: { overallStatus: "healthy", recordsToday: 198, successRate7d: 97.1, recordsFailedToday: 2, avgProcessingTime: "62ms", consecutiveFailures: 0 },
  },
  {
    id: "d365-fo",
    name: "Microsoft D365 F&O",
    subLabel: null,
    badge: "MS",
    badgeColor: ERP_BADGE_COLORS.MS,
    method: "api_integration",
    status: "not_connected",
  },
  {
    id: "bc",
    name: "Microsoft Business Central",
    subLabel: null,
    badge: "BC",
    badgeColor: ERP_BADGE_COLORS.BC,
    method: "prebuilt_connector",
    status: "connected",
    lastSync: "Today, 08:45 AM",
    oauthStatus: { valid: true, expiresInMin: null, authorisedBy: "Mohanraja Sivakumar", authorisedOn: "Feb 14, 2026" },
    bcDetails: { tenantId: "acme-corp.onmicrosoft.com", environment: "PRODUCTION", company: "Acme Corp" },
    connectorScope: BC_CONNECTOR_SCOPE,
    health: { overallStatus: "healthy", recordsToday: 412, successRate7d: 100, recordsFailedToday: 0, avgProcessingTime: "31ms", consecutiveFailures: 0 },
  },
  {
    id: "netsuite",
    name: "Oracle NetSuite",
    subLabel: null,
    badge: "NS",
    badgeColor: ERP_BADGE_COLORS.NS,
    method: "api_integration",
    status: "not_connected",
  },
  {
    id: "infor",
    name: "Infor LN / M3",
    subLabel: null,
    badge: "Infor",
    badgeColor: ERP_BADGE_COLORS.Infor,
    method: "coming_soon",
    status: "coming_soon",
  },
  {
    id: "odoo",
    name: "Odoo",
    subLabel: null,
    badge: "Odoo",
    badgeColor: ERP_BADGE_COLORS.Odoo,
    method: "coming_soon",
    status: "coming_soon",
  },
];

export type SyncDirection = "inbound" | "pulled" | "outbound_push" | "outbound_pull" | "posting_callback" | "posted";

export interface SyncHistoryEntry {
  id: string;
  time: string;
  erp: string;
  erpBadge: string;
  direction: SyncDirection;
  dataType: string;
  records: number;
  status: "success" | "partial" | "failed";
  duration: string | null;
  errors: number;
  ref?: string;
  erpErrorCode?: string;
  erpErrorMessage?: string;
}

export const SYNC_DIRECTION_LABELS: Record<SyncDirection, { symbol: string; label: string }> = {
  inbound: { symbol: "←", label: "Inbound" },
  pulled: { symbol: "↓", label: "Pulled" },
  outbound_push: { symbol: "→", label: "Outbound Push" },
  outbound_pull: { symbol: "←", label: "Outbound Pull" },
  posting_callback: { symbol: "↔", label: "Posting Callback" },
  posted: { symbol: "↑", label: "Posted" },
};

export const mockSyncHistory: SyncHistoryEntry[] = [
  { id: "sh-1", time: "Today 09:12", erp: "SAP S/4HANA Cloud", erpBadge: "SAP", direction: "pulled", dataType: "GL Accounts", records: 1247, status: "success", duration: "1.2s", errors: 0 },
  { id: "sh-2", time: "Today 09:12", erp: "SAP S/4HANA Cloud", erpBadge: "SAP", direction: "pulled", dataType: "Suppliers", records: 47, status: "success", duration: "0.4s", errors: 0 },
  { id: "sh-3", time: "Today 09:00", erp: "SAP S/4HANA Cloud", erpBadge: "SAP", direction: "pulled", dataType: "Profit Centers", records: 156, status: "partial", duration: "0.8s", errors: 1 },
  { id: "sh-4", time: "Today 08:45", erp: "Business Central", erpBadge: "BC", direction: "pulled", dataType: "Vendors", records: 31, status: "success", duration: "0.3s", errors: 0 },
  { id: "sh-5", time: "Today 08:30", erp: "Oracle Fusion", erpBadge: "Oracle", direction: "inbound", dataType: "Purchase Orders", records: 84, status: "success", duration: "0.9s", errors: 0 },
  { id: "sh-6", time: "Today 08:00", erp: "SAP S/4HANA Cloud", erpBadge: "SAP", direction: "posted", dataType: "Invoice Approved", records: 1, status: "success", duration: "1.4s", errors: 0, ref: "INV-0892" },
  { id: "sh-7", time: "Today 08:00", erp: "SAP S/4HANA Cloud", erpBadge: "SAP", direction: "posted", dataType: "Invoice Approved", records: 1, status: "failed", duration: "1.4s", errors: 1, ref: "INV-0891", erpErrorCode: "M8_156", erpErrorMessage: "Vendor account 100245 is blocked for posting in company code US01" },
  { id: "sh-8", time: "Today 07:00", erp: "Oracle Fusion", erpBadge: "Oracle", direction: "outbound_push", dataType: "Invoice Approved", records: 1, status: "success", duration: "142ms", errors: 0, ref: "INV-0893" },
  { id: "sh-9", time: "Today 07:00", erp: "Oracle Fusion", erpBadge: "Oracle", direction: "posting_callback", dataType: "Posting Result Callback", records: 1, status: "success", duration: "89ms", errors: 0 },
  { id: "sh-10", time: "Yesterday", erp: "SAP S/4HANA Cloud", erpBadge: "SAP", direction: "pulled", dataType: "WBS Elements", records: 891, status: "partial", duration: "2.1s", errors: 2 },
  { id: "sh-11", time: "Yesterday", erp: "Business Central", erpBadge: "BC", direction: "posted", dataType: "Credit Note Approved", records: 1, status: "success", duration: "0.8s", errors: 0, ref: "CN-0045" },
  { id: "sh-12", time: "Yesterday", erp: "SAP S/4HANA Cloud", erpBadge: "SAP", direction: "pulled", dataType: "OAuth Token Refresh", records: 0, status: "success", duration: "0.2s", errors: 0 },
];

export type ErrorCategory = "schema" | "validation" | "unmapped" | "delivery" | "auth" | "erp_posting" | "posting_callback_missing" | "oauth_expired" | "scope_insufficient";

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
  erpErrorCode?: string;
  ref?: string;
}

export const ERROR_CATEGORY_CONFIG: Record<ErrorCategory, { label: string; color: string; bgClass: string }> = {
  schema: { label: "Schema Error", color: "text-red-700 dark:text-red-400", bgClass: "bg-red-100 dark:bg-red-900/30" },
  validation: { label: "Validation Error", color: "text-amber-700 dark:text-amber-400", bgClass: "bg-amber-100 dark:bg-amber-900/30" },
  unmapped: { label: "Unmapped Code", color: "text-amber-700 dark:text-amber-400", bgClass: "bg-amber-100 dark:bg-amber-900/30" },
  delivery: { label: "Delivery Failed", color: "text-red-700 dark:text-red-400", bgClass: "bg-red-100 dark:bg-red-900/30" },
  auth: { label: "Auth Error", color: "text-red-700 dark:text-red-400", bgClass: "bg-red-100 dark:bg-red-900/30" },
  erp_posting: { label: "ERP Posting Error", color: "text-red-900 dark:text-red-300", bgClass: "bg-red-200 dark:bg-red-900/50" },
  posting_callback_missing: { label: "Posting Callback Missing", color: "text-muted-foreground", bgClass: "bg-muted" },
  oauth_expired: { label: "OAuth Expired", color: "text-red-700 dark:text-red-400", bgClass: "bg-red-100 dark:bg-red-900/30" },
  scope_insufficient: { label: "Scope Insufficient", color: "text-amber-700 dark:text-amber-400", bgClass: "bg-amber-100 dark:bg-amber-900/30" },
};

export const mockErrorLog: ErrorLogEntry[] = [
  {
    id: "err-1",
    timestamp: "Today 08:00",
    erp: "SAP S/4HANA Cloud",
    erpBadge: "SAP",
    dataType: "Invoice Approved",
    category: "erp_posting",
    message: "SAP error: Vendor 100245 blocked in company code US01 (M8_156)",
    suggestedFix: "Release vendor block in SAP using transaction XK05, then use Re-trigger Posting on invoice INV-0891.",
    resolved: false,
    erpErrorCode: "M8_156",
    ref: "INV-0891",
  },
  {
    id: "err-2",
    timestamp: "Today 09:00",
    erp: "SAP S/4HANA Cloud",
    erpBadge: "SAP",
    dataType: "Profit Centers",
    category: "schema",
    message: "Field 'taxCode' is required but was not sent",
    suggestedFix: "Add the 'taxCode' field to your ERP mapping configuration.",
    resolved: false,
  },
  {
    id: "err-3",
    timestamp: "Yesterday",
    erp: "Oracle Fusion",
    erpBadge: "Oracle",
    dataType: "Invoice Approved",
    category: "posting_callback_missing",
    message: "Webhook delivered (HTTP 200) but no posting result callback received",
    suggestedFix: "Configure the Posting Result Callback in Invoice Write-back to get ERP-level error details.",
    resolved: false,
    ref: "INV-0890",
  },
  {
    id: "err-4",
    timestamp: "Yesterday",
    erp: "SAP S/4HANA Cloud",
    erpBadge: "SAP",
    dataType: "WBS Elements",
    category: "unmapped",
    message: "Payment method code 'C' was not recognized",
    suggestedFix: "Update your field mapping to use one of: ACH, SEPA, CHECK, WIRE.",
    resolved: false,
  },
  {
    id: "err-5",
    timestamp: "Yesterday",
    erp: "SAP S/4HANA Cloud",
    erpBadge: "SAP",
    dataType: "WBS Elements",
    category: "validation",
    message: "WBS element 'PRJ-001.2.5' has expired Valid To date",
    suggestedFix: "Exclude expired WBS elements using Import Filters, or update the record in SAP.",
    resolved: false,
  },
  {
    id: "err-6",
    timestamp: "2 days ago",
    erp: "Oracle Fusion",
    erpBadge: "Oracle",
    dataType: "Invoice Approved",
    category: "delivery",
    message: "Webhook endpoint returned HTTP 502",
    suggestedFix: "Check that your middleware server is running and accessible.",
    resolved: true,
  },
  {
    id: "err-7",
    timestamp: "3 days ago",
    erp: "SAP S/4HANA Cloud",
    erpBadge: "SAP",
    dataType: "OAuth Token",
    category: "oauth_expired",
    message: "SAP S/4HANA Cloud OAuth token expired. Data sync paused.",
    suggestedFix: "Reauthorise the connection in Connector Settings to restore sync.",
    resolved: true,
  },
  {
    id: "err-8",
    timestamp: "4 days ago",
    erp: "SAP S/4HANA Cloud",
    erpBadge: "SAP",
    dataType: "Internal Orders",
    category: "scope_insufficient",
    message: "SAP API returned 403 Forbidden for ControllingOrderService — scope not authorised",
    suggestedFix: "Authorise the extended scope in Connector Settings to grant Alevate access to Internal Orders.",
    resolved: false,
  },
  {
    id: "err-9",
    timestamp: "5 days ago",
    erp: "Oracle Fusion",
    erpBadge: "Oracle",
    dataType: "Suppliers",
    category: "auth",
    message: "API key ak_live_oR7k*** rejected — key may have been rotated",
    suggestedFix: "Verify the API key in your middleware matches the current key shown in Inbound API.",
    resolved: true,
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
  "Entities",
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
] as const;

export type DataType = typeof DATA_TYPES[number];

export const SYNC_HISTORY_DATA_TYPES = {
  masterData: ["Entities", "Suppliers", "Purchase Orders", "GL Accounts", "Cost Centers", "Profit Centers", "Internal Orders", "WBS Elements", "Tax Codes", "Currencies", "Payment Methods", "Payment Terms"],
  outboundEvents: ["Invoice Approved", "Credit Note Approved", "Down Payment Approved", "Invoice Rejected", "Invoice Cancelled"],
  system: ["Posting Result Callback", "OAuth Token Refresh", "Scope Authorisation"],
};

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
  Entities: { total: 7, imported: 6, excluded: 1 },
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
};

export const MOCK_ENTITIES_IN_SCOPE = [
  { code: "US01", name: "Acme Corp US HQ", erp: "SAP Cloud", selected: true },
  { code: "US02", name: "Acme Corp US West", erp: "SAP Cloud", selected: true },
  { code: "UK01", name: "Acme Corp UK Ltd", erp: "BC", selected: true },
  { code: "DE01", name: "Acme GmbH Germany", erp: "SAP Cloud", selected: true },
  { code: "CA01", name: "Acme Canada Ltd", erp: "SAP Cloud", selected: true },
  { code: "SG01", name: "Acme Singapore Pte Ltd", erp: "Oracle", selected: true },
  { code: "AU01", name: "Acme Australia Pty Ltd", erp: "SAP Cloud", selected: false },
];

export interface DataStalenessEntry {
  dataType: string;
  lastSync: string;
  schedule: string;
  status: "ok" | "overdue";
}

export const MOCK_DATA_STALENESS_SAP: DataStalenessEntry[] = [
  { dataType: "Entities", lastSync: "Today 09:12", schedule: "every 4h", status: "ok" },
  { dataType: "Suppliers", lastSync: "Today 09:12", schedule: "every 4h", status: "ok" },
  { dataType: "Purchase Orders", lastSync: "Today 09:12", schedule: "every 4h", status: "ok" },
  { dataType: "GL Accounts", lastSync: "Today 09:12", schedule: "every 4h", status: "ok" },
  { dataType: "Cost Centers", lastSync: "Yesterday", schedule: "every 4h", status: "overdue" },
  { dataType: "Profit Centers", lastSync: "Today 09:00", schedule: "every 4h", status: "ok" },
  { dataType: "Internal Orders", lastSync: "2 days ago", schedule: "daily", status: "overdue" },
  { dataType: "WBS Elements", lastSync: "Yesterday", schedule: "daily", status: "ok" },
  { dataType: "Tax Codes", lastSync: "Today 07:00", schedule: "daily", status: "ok" },
  { dataType: "Currencies", lastSync: "Today 07:00", schedule: "daily", status: "ok" },
  { dataType: "Payment Methods", lastSync: "Today 07:00", schedule: "daily", status: "ok" },
  { dataType: "Payment Terms", lastSync: "Today 07:00", schedule: "daily", status: "ok" },
];

export const MOCK_DATA_STALENESS_BC: DataStalenessEntry[] = [
  { dataType: "Companies", lastSync: "Today 08:45", schedule: "every 4h", status: "ok" },
  { dataType: "Vendors", lastSync: "Today 08:45", schedule: "every 4h", status: "ok" },
  { dataType: "Purchase Orders", lastSync: "Today 08:45", schedule: "every 4h", status: "ok" },
  { dataType: "G/L Accounts", lastSync: "Today 08:45", schedule: "every 4h", status: "ok" },
  { dataType: "Dimensions", lastSync: "Today 08:45", schedule: "every 4h", status: "ok" },
  { dataType: "Tax Groups", lastSync: "Today 08:45", schedule: "every 4h", status: "ok" },
  { dataType: "Payment Terms", lastSync: "Today 08:45", schedule: "every 4h", status: "ok" },
  { dataType: "Payment Methods", lastSync: "Today 08:45", schedule: "every 4h", status: "ok" },
  { dataType: "Currencies", lastSync: "Today 08:45", schedule: "every 4h", status: "ok" },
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
  { id: "fmt-1", erpName: "SAP S/4HANA Cloud (Private Edition)", badge: "SAP", badgeColor: ERP_BADGE_COLORS.SAP, dataTypes: "12 data types", updatedDate: "Mar 2026" },
  { id: "fmt-2", erpName: "SAP S/4HANA On-Premise", badge: "SAP", badgeColor: ERP_BADGE_COLORS.SAP, dataTypes: "12 data types", updatedDate: "Mar 2026" },
  { id: "fmt-3", erpName: "SAP ECC On-Premise", badge: "SAP", badgeColor: ERP_BADGE_COLORS.SAP, dataTypes: "12 data types", updatedDate: "Mar 2026" },
  { id: "fmt-4", erpName: "Oracle Fusion", badge: "Oracle", badgeColor: ERP_BADGE_COLORS.Oracle, dataTypes: "12 data types", updatedDate: "Mar 2026" },
  { id: "fmt-5", erpName: "Microsoft D365 F&O", badge: "MS", badgeColor: ERP_BADGE_COLORS.MS, dataTypes: "12 data types", updatedDate: "Feb 2026" },
  { id: "fmt-6", erpName: "Oracle NetSuite", badge: "NS", badgeColor: ERP_BADGE_COLORS.NS, dataTypes: "12 data types", updatedDate: "Feb 2026" },
  { id: "fmt-7", erpName: "Generic ERP", badge: "GEN", badgeColor: ERP_BADGE_COLORS.Custom, dataTypes: "All Alevate fields", updatedDate: "Mar 2026" },
];

export const WEBHOOK_EVENTS = [
  { id: "invoice-approved", label: "Invoice Approved", locked: true, enabled: true },
  { id: "credit-note-approved", label: "Credit Note Approved", locked: true, enabled: true },
  { id: "down-payment-approved", label: "Down Payment Approved", locked: false, enabled: false },
  { id: "invoice-rejected", label: "Invoice Rejected", locked: false, enabled: false },
  { id: "invoice-cancelled", label: "Invoice Cancelled", locked: false, enabled: false },
];

export const PULL_STATUSES = [
  { id: "approved", label: "Approved", locked: true, enabled: true },
  { id: "rejected", label: "Rejected", locked: true, enabled: true },
  { id: "on-hold", label: "On Hold", locked: false, enabled: false },
  { id: "pending-approval", label: "Pending Approval", locked: false, enabled: false },
];

export const HISTORICAL_CUTOFF_DEFAULTS: { dataType: string; hasCutoff: boolean; defaultDate: string }[] = [
  { dataType: "Entities", hasCutoff: false, defaultDate: "" },
  { dataType: "Suppliers", hasCutoff: true, defaultDate: "2020-01-01" },
  { dataType: "Purchase Orders", hasCutoff: true, defaultDate: "2022-01-01" },
  { dataType: "GL Accounts", hasCutoff: false, defaultDate: "" },
  { dataType: "Cost Centers", hasCutoff: false, defaultDate: "" },
  { dataType: "Profit Centers", hasCutoff: false, defaultDate: "" },
  { dataType: "Internal Orders", hasCutoff: true, defaultDate: "2022-01-01" },
  { dataType: "WBS Elements", hasCutoff: true, defaultDate: "2022-01-01" },
  { dataType: "Tax Codes", hasCutoff: false, defaultDate: "" },
  { dataType: "Currencies", hasCutoff: false, defaultDate: "" },
  { dataType: "Payment Methods", hasCutoff: false, defaultDate: "" },
  { dataType: "Payment Terms", hasCutoff: false, defaultDate: "" },
];
