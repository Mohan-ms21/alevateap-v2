export type ERPProfileStatus = "Active" | "Setup Required" | "Warning" | "Disabled";
export type ERPDirection = "Master Data Import" | "Invoice Posting" | "Both";
export type ERPEnvironment = "Production" | "Staging";
export type ERPConnectionPath = "Middleware / iPaaS" | "Direct ERP API" | "Other";

export interface ERPProfile {
  id: string;
  name: string;
  erpCategory: string;
  connectionPath: ERPConnectionPath;
  direction: ERPDirection;
  environment: ERPEnvironment;
  status: ERPProfileStatus;
  lastActivity: string;
  middlewareName?: string;
  companyCodes?: string[];
}

export interface ActivityEntry {
  id: string;
  time: string;
  erpProfile: string;
  direction: "Import" | "Posting" | "Callback";
  apiEvent: string;
  records: number | null;
  status: "Success" | "Partial" | "Failed" | "Warning";
  duration: string | null;
  ref?: string;
  errorSummary?: string;
  suggestedFix?: string;
}

export interface WebhookEntry {
  id: string;
  name: string;
  erpProfile: string;
  event: string;
  targetUrl: string;
  status: "Active" | "Disabled" | "Error";
  lastDelivery: string;
  failureCount: number;
}

export interface CallbackEntry {
  id: string;
  callbackType: string;
  erpProfile: string;
  endpointStatus: "Active" | "Not configured";
  lastReceived: string;
  lastResult: "Success" | "Failed" | "—";
}

// ─── Display config ─────────────────────────────────────────────────────────

export const ERP_CATEGORY_COLORS: Record<string, string> = {
  "SAP": "#0070F2",
  "Microsoft Dynamics": "#107C10",
  "Oracle": "#C74634",
  "NetSuite": "#00B4D8",
  "Infor": "#4F46E5",
  "Workday": "#F36D21",
  "Sage": "#00DC82",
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
  "Other": "OTH",
};

export const ERP_CATEGORIES = [
  "SAP",
  "Microsoft Dynamics",
  "Oracle",
  "NetSuite",
  "Workday",
  "Sage",
  "Infor",
  "Other",
];

export const CONNECTION_PATHS: ERPConnectionPath[] = [
  "Middleware / iPaaS",
  "Direct ERP API",
  "Other",
];

// ─── Mock data ───────────────────────────────────────────────────────────────

export const mockERPProfiles: ERPProfile[] = [
  {
    id: "erp-1",
    name: "SAP S/4HANA Production",
    erpCategory: "SAP",
    connectionPath: "Middleware / iPaaS",
    direction: "Both",
    environment: "Production",
    status: "Active",
    lastActivity: "Today 09:12",
    middlewareName: "SAP CPI",
    companyCodes: ["US01", "CA01", "DE01"],
  },
  {
    id: "erp-2",
    name: "Microsoft D365 Canada",
    erpCategory: "Microsoft Dynamics",
    connectionPath: "Direct ERP API",
    direction: "Invoice Posting",
    environment: "Staging",
    status: "Setup Required",
    lastActivity: "Not yet tested",
    companyCodes: ["CA01"],
  },
  {
    id: "erp-3",
    name: "Oracle Fusion EMEA",
    erpCategory: "Oracle",
    connectionPath: "Middleware / iPaaS",
    direction: "Master Data Import",
    environment: "Production",
    status: "Warning",
    lastActivity: "Yesterday 16:40",
    middlewareName: "Boomi",
    companyCodes: ["UK01", "DE01"],
  },
];

export const mockWebhooks: WebhookEntry[] = [
  {
    id: "wh-1",
    name: "Invoice Approved — SAP",
    erpProfile: "SAP S/4HANA Production",
    event: "Invoice Approved",
    targetUrl: "https://middleware.acmecorp.com/alevate/approved",
    status: "Active",
    lastDelivery: "Today 09:12",
    failureCount: 0,
  },
  {
    id: "wh-2",
    name: "Ready for Posting — Oracle",
    erpProfile: "Oracle Fusion EMEA",
    event: "Invoice Ready for Posting",
    targetUrl: "https://boomi.acme.eu/flows/erp-posting",
    status: "Error",
    lastDelivery: "Yesterday 16:40",
    failureCount: 3,
  },
  {
    id: "wh-3",
    name: "Invoice Cancelled — SAP",
    erpProfile: "SAP S/4HANA Production",
    event: "Invoice Cancelled",
    targetUrl: "https://middleware.acmecorp.com/alevate/cancelled",
    status: "Active",
    lastDelivery: "3 days ago",
    failureCount: 0,
  },
];

export const mockCallbacks: CallbackEntry[] = [
  {
    id: "cb-1",
    callbackType: "Posting Success",
    erpProfile: "SAP S/4HANA Production",
    endpointStatus: "Active",
    lastReceived: "Today 09:14",
    lastResult: "Success",
  },
  {
    id: "cb-2",
    callbackType: "Posting Failed",
    erpProfile: "SAP S/4HANA Production",
    endpointStatus: "Active",
    lastReceived: "Yesterday",
    lastResult: "Failed",
  },
  {
    id: "cb-3",
    callbackType: "ERP Document Number Updated",
    erpProfile: "SAP S/4HANA Production",
    endpointStatus: "Active",
    lastReceived: "Today 09:14",
    lastResult: "Success",
  },
  {
    id: "cb-4",
    callbackType: "Posting Failed",
    erpProfile: "Oracle Fusion EMEA",
    endpointStatus: "Active",
    lastReceived: "Yesterday 16:40",
    lastResult: "Failed",
  },
  {
    id: "cb-5",
    callbackType: "Payment Completed",
    erpProfile: "SAP S/4HANA Production",
    endpointStatus: "Active",
    lastReceived: "2 days ago",
    lastResult: "Success",
  },
  {
    id: "cb-6",
    callbackType: "Payment Scheduled",
    erpProfile: "Microsoft D365 Canada",
    endpointStatus: "Not configured",
    lastReceived: "—",
    lastResult: "—",
  },
];

export const mockActivity: ActivityEntry[] = [
  {
    id: "act-1",
    time: "Today 09:12",
    erpProfile: "SAP S/4HANA Production",
    direction: "Import",
    apiEvent: "Supplier Import",
    records: 47,
    status: "Success",
    duration: "0.4s",
  },
  {
    id: "act-2",
    time: "Today 09:12",
    erpProfile: "SAP S/4HANA Production",
    direction: "Import",
    apiEvent: "GL Account Import",
    records: 1247,
    status: "Success",
    duration: "1.2s",
  },
  {
    id: "act-3",
    time: "Today 09:00",
    erpProfile: "SAP S/4HANA Production",
    direction: "Import",
    apiEvent: "Goods Receipt Import",
    records: 156,
    status: "Partial",
    duration: "0.8s",
    errorSummary: "Field 'taxCode' is required but was not sent for 4 records",
    suggestedFix: "Add the 'taxCode' field to your ERP or middleware mapping configuration.",
  },
  {
    id: "act-4",
    time: "Today 08:00",
    erpProfile: "SAP S/4HANA Production",
    direction: "Posting",
    apiEvent: "Invoice Posting Sent",
    records: 1,
    status: "Success",
    duration: "142ms",
    ref: "INV-0892",
  },
  {
    id: "act-5",
    time: "Yesterday 16:40",
    erpProfile: "Oracle Fusion EMEA",
    direction: "Callback",
    apiEvent: "Posting Failed Callback",
    records: 1,
    status: "Failed",
    duration: null,
    errorSummary: "Webhook endpoint returned HTTP 502",
    suggestedFix: "Check that your middleware server is running and accessible at the configured callback URL.",
  },
  {
    id: "act-6",
    time: "Yesterday",
    erpProfile: "SAP S/4HANA Production",
    direction: "Callback",
    apiEvent: "Posting Success Callback",
    records: 1,
    status: "Success",
    duration: "98ms",
    ref: "INV-0888",
  },
  {
    id: "act-7",
    time: "Yesterday",
    erpProfile: "SAP S/4HANA Production",
    direction: "Import",
    apiEvent: "Purchase Order Import",
    records: 891,
    status: "Partial",
    duration: "2.1s",
    errorSummary: "WBS element 'PRJ-001.2.5' has expired Valid To date",
    suggestedFix: "Exclude expired WBS elements from your middleware filter before sending.",
  },
  {
    id: "act-8",
    time: "2 days ago",
    erpProfile: "SAP S/4HANA Production",
    direction: "Callback",
    apiEvent: "Payment Status Callback",
    records: 1,
    status: "Success",
    duration: "112ms",
  },
];

// ─── Legacy exports (unused) ─────────────────────────────────────────────────
export type EntityInScope = { code: string; name: string; erpProfile: string; currency: string; active: boolean };
export const mockEntities: EntityInScope[] = [];
export const DATA_OBJECTS: unknown[] = [];
export const MAPPING_TEMPLATES: unknown[] = [];
export const INTEGRATION_METHODS = CONNECTION_PATHS;
export type ERPStatus = "connected" | "not-connected" | "auth-error" | "syncing";
export interface ERPSystem { id: string; name: string; badge: string; badgeColor: string; status: ERPStatus; }
export const standardERPs: ERPSystem[] = [];
export const ERP_BADGE_COLORS: Record<string, string> = ERP_CATEGORY_COLORS;
export const mockSyncHistory: unknown[] = [];
export const mockErrorLog: unknown[] = [];
export type FilterRule = { id: string; type: string; field: string; condition: string; value: string | null };
export type DataType = string;
export type SyncHistoryEntry = { id: string };
export type ErrorLogEntry = { id: string };
