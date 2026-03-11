import {
  Wallet,
  Building,
  TrendingUp,
  Hash,
  Network,
  Receipt,
  Coins,
  CreditCard,
  Clock,
} from "lucide-react";

export interface EntitySummary {
  id: string;
  title: string;
  slug: string;
  description: string;
  icon: typeof Wallet;
  recordCount: number;
  lastSyncTime: string;
  lastSyncMinutesAgo: number;
  status: "active" | "stale" | "validation_errors" | "no_data";
  syncAdded: number;
  syncUpdated: number;
  syncRemoved: number;
}

export const entitySummaries: EntitySummary[] = [
  { id: "gl-accounts", title: "GL Accounts", slug: "gl-accounts", description: "General Ledger accounts for invoice posting", icon: Wallet, recordCount: 1247, lastSyncTime: "Today, 09:12 AM", lastSyncMinutesAgo: 45, status: "active", syncAdded: 3, syncUpdated: 47, syncRemoved: 0 },
  { id: "cost-centers", title: "Cost Centers", slug: "cost-centers", description: "Cost center allocations for expense tracking", icon: Building, recordCount: 342, lastSyncTime: "Today, 08:30 AM", lastSyncMinutesAgo: 90, status: "active", syncAdded: 0, syncUpdated: 0, syncRemoved: 0 },
  { id: "profit-centers", title: "Profit Centers", slug: "profit-centers", description: "Profit center assignments for revenue tracking", icon: TrendingUp, recordCount: 156, lastSyncTime: "Today, 09:00 AM", lastSyncMinutesAgo: 60, status: "active", syncAdded: 1, syncUpdated: 5, syncRemoved: 0 },
  { id: "internal-orders", title: "Internal Orders", slug: "internal-orders", description: "Internal order numbers for project tracking", icon: Hash, recordCount: 523, lastSyncTime: "Yesterday, 11:45 PM", lastSyncMinutesAgo: 580, status: "stale", syncAdded: 0, syncUpdated: 0, syncRemoved: 0 },
  { id: "wbs-elements", title: "WBS Elements", slug: "wbs-elements", description: "Work Breakdown Structure elements for projects", icon: Network, recordCount: 891, lastSyncTime: "Yesterday, 11:45 PM", lastSyncMinutesAgo: 580, status: "stale", syncAdded: 0, syncUpdated: 0, syncRemoved: 0 },
  { id: "tax-codes", title: "Tax Codes", slug: "tax-codes", description: "Standard and withholding tax codes for invoices", icon: Receipt, recordCount: 48, lastSyncTime: "Today, 09:10 AM", lastSyncMinutesAgo: 50, status: "active", syncAdded: 0, syncUpdated: 2, syncRemoved: 0 },
  { id: "currencies", title: "Currencies", slug: "currencies", description: "Currency codes and exchange rate configurations", icon: Coins, recordCount: 32, lastSyncTime: "Today, 08:00 AM", lastSyncMinutesAgo: 120, status: "active", syncAdded: 0, syncUpdated: 1, syncRemoved: 0 },
  { id: "payment-methods", title: "Payment Methods", slug: "payment-methods", description: "Available payment methods for vendor payments", icon: CreditCard, recordCount: 12, lastSyncTime: "Today, 07:30 AM", lastSyncMinutesAgo: 150, status: "active", syncAdded: 0, syncUpdated: 0, syncRemoved: 0 },
  { id: "payment-terms", title: "Payment Terms", slug: "payment-terms", description: "Payment term configurations and discount conditions", icon: Clock, recordCount: 24, lastSyncTime: "Today, 07:30 AM", lastSyncMinutesAgo: 150, status: "active", syncAdded: 0, syncUpdated: 0, syncRemoved: 0 },
  { id: "entities", title: "Entities", slug: "entities", description: "Company codes, legal entities, and subsidiaries across your ERP systems", icon: Building, recordCount: 7, lastSyncTime: "Today, 09:12 AM", lastSyncMinutesAgo: 45, status: "active", syncAdded: 0, syncUpdated: 0, syncRemoved: 0 },
];

export interface CompanyCodeScope {
  code: string;
  name: string;
  erp: string;
  region: "AMERICAS" | "EMEA" | "APAC";
}

export const companyCodeScopes: CompanyCodeScope[] = [
  { code: "US01", name: "Acme Corp US HQ", erp: "SAP", region: "AMERICAS" },
  { code: "US02", name: "Acme Corp US West", erp: "SAP", region: "AMERICAS" },
  { code: "CA01", name: "Acme Canada Ltd", erp: "SAP", region: "AMERICAS" },
  { code: "BR01", name: "Acme Brasil SA", erp: "Oracle", region: "AMERICAS" },
  { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", region: "EMEA" },
  { code: "DE01", name: "Acme GmbH", erp: "SAP", region: "EMEA" },
  { code: "FR01", name: "Acme France SAS", erp: "SAP", region: "EMEA" },
  { code: "AE01", name: "Acme MEA FZE", erp: "Oracle", region: "EMEA" },
  { code: "SG01", name: "Acme Singapore Pte Ltd", erp: "SAP", region: "APAC" },
  { code: "AU01", name: "Acme Australia Pty Ltd", erp: "NetSuite", region: "APAC" },
  { code: "JP01", name: "Acme Japan KK", erp: "SAP", region: "APAC" },
  { code: "IN01", name: "Acme India Pvt Ltd", erp: "Oracle", region: "APAC" },
];

export interface GLAccount {
  id: string;
  accountNumber: string;
  description: string;
  accountType: "P&L" | "Balance Sheet" | "CostElement" | "Statistical" | "Memo";
  accountGroup: string;
  accountCurrency?: string;
  primaryCompanyCode: string;
  validFrom?: string;
  validTo?: string | null;
  isControlAccount: boolean;
  accountStatus: "Active" | "Blocked" | "Expired";
  erpSystemId: "SAP" | "Oracle" | "NetSuite" | "D365" | "Infor" | "Odoo";
  lastSyncedAt: string;
  entityAssignments: { entityCode: string; entityName: string; erpSystemId: string; status: "Active" | "Blocked" }[];
  usageYtd: number;
  postedValueYtd: number;
  avgTransaction: number;
  lastUsed?: string;
  topCostCenters?: { costCenterCode: string; description: string; invoiceCount: number }[];
  recentPostings: { invoiceNumber: string; date: string; amount: number; postedBy: string }[];
  activity: { date: string; action: string; user: string; details: string }[];
}

export const glAccountsData: GLAccount[] = [
  {
    id: "GL-001", accountNumber: "110000", description: "Cash and Cash Equivalents", accountType: "Balance Sheet", accountGroup: "Liquid Assets",
    accountCurrency: "USD", primaryCompanyCode: "US01", validFrom: "2019-01-01", validTo: null, isControlAccount: false,
    accountStatus: "Active", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T09:12:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Active" },
      { entityCode: "UK01", entityName: "Acme Corp UK Ltd", erpSystemId: "SAP", status: "Active" },
    ],
    usageYtd: 48, postedValueYtd: 240000, avgTransaction: 5000, lastUsed: "2026-03-07",
    recentPostings: [
      { invoiceNumber: "INV-2026-0892", date: "2026-03-07", amount: 8000, postedBy: "System" },
      { invoiceNumber: "INV-2026-0880", date: "2026-03-06", amount: 12300, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-002", accountNumber: "400000", description: "Revenue - Products", accountType: "P&L", accountGroup: "Revenue Accounts",
    primaryCompanyCode: "US01", validFrom: "2019-12-31", validTo: null, isControlAccount: false,
    accountStatus: "Active", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T09:12:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Active" },
      { entityCode: "US02", entityName: "Acme Corp US West", erpSystemId: "SAP", status: "Active" },
      { entityCode: "CA01", entityName: "Acme Canada Ltd", erpSystemId: "SAP", status: "Active" },
      { entityCode: "UK01", entityName: "Acme Corp UK Ltd", erpSystemId: "SAP", status: "Active" },
    ],
    usageYtd: 1247, postedValueYtd: 8400000, avgTransaction: 7000, lastUsed: "2026-03-07",
    topCostCenters: [
      { costCenterCode: "CC-1100", description: "Finance & Accounting", invoiceCount: 342 },
      { costCenterCode: "CC-1500", description: "Marketing & Communications", invoiceCount: 189 },
      { costCenterCode: "CC-1200", description: "Information Technology", invoiceCount: 67 },
    ],
    recentPostings: [
      { invoiceNumber: "INV-2026-0892", date: "2026-03-08", amount: 8450, postedBy: "System" },
      { invoiceNumber: "INV-2026-0880", date: "2026-03-07", amount: 12300, postedBy: "System" },
      { invoiceNumber: "INV-2026-0875", date: "2026-03-06", amount: 4200, postedBy: "J. Martinez" },
      { invoiceNumber: "INV-2026-0861", date: "2026-03-05", amount: 15600, postedBy: "System" },
      { invoiceNumber: "INV-2026-0849", date: "2026-03-04", amount: 3100, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
      { date: "2026-03-01T14:30:00Z", action: "Entity Added", user: "System", details: "Added UK01 entity assignment via ERP sync" },
      { date: "2026-01-15T10:00:00Z", action: "ERP Sync", user: "System", details: "Added to UK01 entity via ERP sync" },
    ],
  },
  {
    id: "GL-003", accountNumber: "600100", description: "Software Licences", accountType: "P&L", accountGroup: "IT Expenses",
    primaryCompanyCode: "US01", validFrom: "2020-01-01", validTo: null, isControlAccount: false,
    accountStatus: "Active", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T09:12:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Active" },
    ],
    usageYtd: 34, postedValueYtd: 620000, avgTransaction: 18235, lastUsed: "2026-03-05",
    topCostCenters: [
      { costCenterCode: "CC-1200", description: "Information Technology", invoiceCount: 28 },
      { costCenterCode: "CC-1100", description: "Finance & Accounting", invoiceCount: 4 },
      { costCenterCode: "CC-1600", description: "Research & Development", invoiceCount: 2 },
    ],
    recentPostings: [
      { invoiceNumber: "INV-2026-0865", date: "2026-03-05", amount: 4500, postedBy: "K. Chen" },
      { invoiceNumber: "INV-2026-0852", date: "2026-03-04", amount: 2100, postedBy: "System" },
      { invoiceNumber: "INV-2026-0841", date: "2026-03-03", amount: 950, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
      { date: "2026-03-05T11:20:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-004", accountNumber: "640100", description: "Marketing Expenses", accountType: "P&L", accountGroup: "Operating Expenses",
    primaryCompanyCode: "US01", validFrom: "2019-01-01", validTo: null, isControlAccount: false,
    accountStatus: "Active", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T09:12:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Active" },
      { entityCode: "US02", entityName: "Acme Corp US West", erpSystemId: "SAP", status: "Active" },
    ],
    usageYtd: 89, postedValueYtd: 1240000, avgTransaction: 13933, lastUsed: "2026-03-06",
    recentPostings: [
      { invoiceNumber: "INV-2026-0870", date: "2026-03-06", amount: 1500, postedBy: "System" },
      { invoiceNumber: "INV-2026-0858", date: "2026-03-04", amount: 8200, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-005", accountNumber: "210000", description: "Accounts Payable", accountType: "Balance Sheet", accountGroup: "Current Liabilities",
    primaryCompanyCode: "US01", validFrom: "2019-01-01", validTo: null, isControlAccount: true,
    accountStatus: "Active", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T09:12:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Active" },
      { entityCode: "UK01", entityName: "Acme Corp UK Ltd", erpSystemId: "SAP", status: "Active" },
      { entityCode: "DE01", entityName: "Acme GmbH Germany", erpSystemId: "SAP", status: "Active" },
    ],
    usageYtd: 0, postedValueYtd: 0, avgTransaction: 0,
    recentPostings: [],
    activity: [
      { date: "2026-03-10T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-006", accountNumber: "520000", description: "Professional Services", accountType: "P&L", accountGroup: "Operating Expenses",
    primaryCompanyCode: "UK01", validFrom: "2021-04-01", validTo: "2025-12-31", isControlAccount: false,
    accountStatus: "Expired", erpSystemId: "Oracle", lastSyncedAt: "2026-03-10T09:12:00Z",
    entityAssignments: [
      { entityCode: "UK01", entityName: "Acme Corp UK Ltd", erpSystemId: "Oracle", status: "Blocked" },
    ],
    usageYtd: 2, postedValueYtd: 45000, avgTransaction: 22500, lastUsed: "2026-01-15",
    recentPostings: [
      { invoiceNumber: "INV-2026-0412", date: "2026-01-15", amount: 22500, postedBy: "System" },
      { invoiceNumber: "INV-2026-0411", date: "2026-01-14", amount: 22500, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from Oracle Cloud" },
      { date: "2026-01-01T00:00:00Z", action: "Account Blocked", user: "System", details: "Account expired — valid to date 2025-12-31 has passed" },
    ],
  },
  {
    id: "GL-007", accountNumber: "500000", description: "Cost of Goods Sold", accountType: "P&L", accountGroup: "COGS",
    primaryCompanyCode: "US01", validFrom: "2020-01-01", validTo: null, isControlAccount: false,
    accountStatus: "Active", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T09:12:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Active" },
      { entityCode: "US02", entityName: "Acme Corp US West", erpSystemId: "SAP", status: "Active" },
      { entityCode: "DE01", entityName: "Acme GmbH Germany", erpSystemId: "SAP", status: "Active" },
    ],
    usageYtd: 892, postedValueYtd: 4210000, avgTransaction: 4720, lastUsed: "2026-03-08",
    topCostCenters: [
      { costCenterCode: "CC-1300", description: "Operations & Logistics", invoiceCount: 412 },
      { costCenterCode: "CC-1100", description: "Finance & Accounting", invoiceCount: 256 },
      { costCenterCode: "CC-1200", description: "Information Technology", invoiceCount: 124 },
    ],
    recentPostings: [
      { invoiceNumber: "INV-2026-0891", date: "2026-03-08", amount: 5200, postedBy: "System" },
      { invoiceNumber: "INV-2026-0879", date: "2026-03-07", amount: 8900, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-008", accountNumber: "600200", description: "Travel & Entertainment", accountType: "P&L", accountGroup: "Operating Expenses",
    primaryCompanyCode: "US01", validFrom: "2020-01-01", validTo: null, isControlAccount: false,
    accountStatus: "Active", erpSystemId: "NetSuite", lastSyncedAt: "2026-03-10T08:45:00Z",
    entityAssignments: [
      { entityCode: "AU01", entityName: "Acme Australia Pty Ltd", erpSystemId: "NetSuite", status: "Active" },
      { entityCode: "SG01", entityName: "Acme Singapore Pte Ltd", erpSystemId: "NetSuite", status: "Active" },
    ],
    usageYtd: 423, postedValueYtd: 890000, avgTransaction: 2104, lastUsed: "2026-03-06",
    recentPostings: [
      { invoiceNumber: "INV-2026-0870", date: "2026-03-06", amount: 1500, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T08:45:00Z", action: "ERP Sync", user: "System", details: "Synced from NetSuite" },
    ],
  },
  {
    id: "GL-009", accountNumber: "600300", description: "Professional Services & Consulting", accountType: "P&L", accountGroup: "Operating Expenses",
    primaryCompanyCode: "US01", validFrom: "2020-06-01", validTo: null, isControlAccount: false,
    accountStatus: "Active", erpSystemId: "D365", lastSyncedAt: "2026-03-10T07:30:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "D365", status: "Active" },
      { entityCode: "CA01", entityName: "Acme Canada Ltd", erpSystemId: "D365", status: "Active" },
    ],
    usageYtd: 312, postedValueYtd: 1850000, avgTransaction: 5929, lastUsed: "2026-03-08",
    recentPostings: [
      { invoiceNumber: "INV-2026-0890", date: "2026-03-08", amount: 12000, postedBy: "System" },
      { invoiceNumber: "INV-2026-0878", date: "2026-03-07", amount: 7500, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T07:30:00Z", action: "ERP Sync", user: "System", details: "Synced from Microsoft Dynamics 365" },
    ],
  },
  {
    id: "GL-010", accountNumber: "600400", description: "Marketing & Advertising Expenses", accountType: "P&L", accountGroup: "Operating Expenses",
    accountCurrency: "CAD", primaryCompanyCode: "CA01", validFrom: "2021-01-01", validTo: null, isControlAccount: false,
    accountStatus: "Blocked", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T09:12:00Z",
    entityAssignments: [
      { entityCode: "CA01", entityName: "Acme Canada Ltd", erpSystemId: "SAP", status: "Blocked" },
    ],
    usageYtd: 0, postedValueYtd: 0, avgTransaction: 0, lastUsed: "2025-12-15",
    recentPostings: [],
    activity: [
      { date: "2026-03-10T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
      { date: "2026-01-10T16:00:00Z", action: "Account Blocked", user: "R. Patel", details: "Blocked in ERP pending budget review" },
    ],
  },
  {
    id: "GL-011", accountNumber: "700100", description: "Depreciation Expense", accountType: "P&L", accountGroup: "Non-Cash Expenses",
    primaryCompanyCode: "US01", validFrom: "2019-01-01", validTo: null, isControlAccount: false,
    accountStatus: "Active", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T09:12:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Active" },
      { entityCode: "UK01", entityName: "Acme Corp UK Ltd", erpSystemId: "SAP", status: "Active" },
      { entityCode: "DE01", entityName: "Acme GmbH Germany", erpSystemId: "SAP", status: "Active" },
      { entityCode: "SG01", entityName: "Acme Singapore Pte Ltd", erpSystemId: "SAP", status: "Active" },
    ],
    usageYtd: 48, postedValueYtd: 1200000, avgTransaction: 25000, lastUsed: "2026-02-28",
    recentPostings: [
      { invoiceNumber: "JE-2026-0028", date: "2026-02-28", amount: 125000, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-012", accountNumber: "120000", description: "Accounts Receivable", accountType: "Balance Sheet", accountGroup: "Current Assets",
    accountCurrency: "GBP", primaryCompanyCode: "UK01", validFrom: "2019-01-01", validTo: null, isControlAccount: true,
    accountStatus: "Active", erpSystemId: "Oracle", lastSyncedAt: "2026-03-10T09:12:00Z",
    entityAssignments: [
      { entityCode: "UK01", entityName: "Acme Corp UK Ltd", erpSystemId: "Oracle", status: "Active" },
      { entityCode: "DE01", entityName: "Acme GmbH Germany", erpSystemId: "Oracle", status: "Active" },
    ],
    usageYtd: 1560, postedValueYtd: 32000000, avgTransaction: 20513, lastUsed: "2026-03-07",
    recentPostings: [
      { invoiceNumber: "INV-2026-0876", date: "2026-03-07", amount: 14200, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from Oracle Cloud" },
    ],
  },
  {
    id: "GL-013", accountNumber: "600500", description: "Utilities & Facilities", accountType: "P&L", accountGroup: "Operating Expenses",
    primaryCompanyCode: "US01", validFrom: "2020-01-01", validTo: null, isControlAccount: false,
    accountStatus: "Active", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T09:12:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Active" },
      { entityCode: "CA01", entityName: "Acme Canada Ltd", erpSystemId: "SAP", status: "Active" },
      { entityCode: "UK01", entityName: "Acme Corp UK Ltd", erpSystemId: "SAP", status: "Active" },
    ],
    usageYtd: 187, postedValueYtd: 560000, avgTransaction: 2994, lastUsed: "2026-03-05",
    recentPostings: [
      { invoiceNumber: "INV-2026-0860", date: "2026-03-05", amount: 2800, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-014", accountNumber: "600600", description: "Insurance Premiums", accountType: "P&L", accountGroup: "Operating Expenses",
    accountCurrency: "USD", primaryCompanyCode: "US01", validFrom: "2020-01-01", validTo: null, isControlAccount: false,
    accountStatus: "Active", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T09:12:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Active" },
    ],
    usageYtd: 24, postedValueYtd: 180000, avgTransaction: 7500, lastUsed: "2026-02-15",
    recentPostings: [
      { invoiceNumber: "INV-2026-0810", date: "2026-02-15", amount: 15000, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-015", accountNumber: "800100", description: "Intercompany Clearing", accountType: "Memo", accountGroup: "Intercompany",
    primaryCompanyCode: "US01", validFrom: "2022-01-01", validTo: null, isControlAccount: false,
    accountStatus: "Active", erpSystemId: "D365", lastSyncedAt: "2026-03-10T07:30:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "D365", status: "Active" },
      { entityCode: "CA01", entityName: "Acme Canada Ltd", erpSystemId: "D365", status: "Active" },
    ],
    usageYtd: 12, postedValueYtd: 85000, avgTransaction: 7083, lastUsed: "2026-03-01",
    recentPostings: [
      { invoiceNumber: "IC-2026-0015", date: "2026-03-01", amount: 12000, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T07:30:00Z", action: "ERP Sync", user: "System", details: "Synced from Microsoft Dynamics 365" },
    ],
  },
];

export type DataSource = "erp" | "alevate_catalog" | "user_defined";

export interface EntityAssignment {
  code: string;
  name: string;
  erp: string;
  status: "active" | "blocked";
  isDefault?: boolean;
}

export interface ActivityEntry {
  date: string;
  action: string;
  user: string;
  details: string;
}

export interface CurrencyRecord {
  id: string;
  code: string;
  name: string;
  numericCode: string;
  minorUnits: number;
  symbol: string;
  countries: string;
  source: DataSource;
  sourceErp?: string;
  exchangeRate: number;
  rateType: string;
  lastUpdated: string;
  lastUpdatedMinutesAgo: number;
  updateFrequency: string;
  rateSource: string;
  validFrom: string;
  validTo: string | null;
  status: "active" | "stale" | "inactive";
  usageYTD: number;
  totalValueYTD: number;
  avgInvoiceValue: number;
  volatility30d: number;
  rateMin30d: number;
  rateMax30d: number;
  entityAssignments: EntityAssignment[];
  rateHistory: { date: string; rate: number; change: number; source: string; by: string }[];
  activity: ActivityEntry[];
}

export const currenciesData: CurrencyRecord[] = [
  { id: "CUR-001", code: "USD", name: "United States Dollar", numericCode: "840", minorUnits: 2, symbol: "$", countries: "United States", source: "erp", sourceErp: "SAP", exchangeRate: 1.0000, rateType: "Company Code Default", lastUpdated: "2 hours ago", lastUpdatedMinutesAgo: 120, updateFrequency: "Daily (automated)", rateSource: "SAP S/4HANA", validFrom: "2020-01-01", validTo: null, status: "active", usageYTD: 3420, totalValueYTD: 78000000, avgInvoiceValue: 22807, volatility30d: 0, rateMin30d: 1.0, rateMax30d: 1.0, entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active", isDefault: true }, { code: "US02", name: "Acme Corp US West", erp: "SAP", status: "active" }, { code: "CA01", name: "Acme Canada Ltd", erp: "SAP", status: "active" }], rateHistory: [{ date: "2026-03-08", rate: 1.0, change: 0, source: "SAP (auto)", by: "System" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "CUR-002", code: "EUR", name: "Euro", numericCode: "978", minorUnits: 2, symbol: "\u20AC", countries: "Austria, Belgium, Cyprus, Estonia, Finland, France, Germany...", source: "erp", sourceErp: "SAP", exchangeRate: 0.9234, rateType: "Market Standard", lastUpdated: "1 day ago", lastUpdatedMinutesAgo: 1440, updateFrequency: "Daily (automated)", rateSource: "SAP S/4HANA", validFrom: "2020-01-01", validTo: null, status: "active", usageYTD: 1892, totalValueYTD: 42000000, avgInvoiceValue: 22196, volatility30d: 1.8, rateMin30d: 0.9120, rateMax30d: 0.9340, entityAssignments: [{ code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active", isDefault: true }, { code: "FR01", name: "Acme France SAS", erp: "SAP", status: "active", isDefault: true }, { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" }], rateHistory: [{ date: "2026-03-07", rate: 0.9234, change: -0.0012, source: "SAP (auto)", by: "System" }, { date: "2026-03-06", rate: 0.9246, change: 0.0018, source: "SAP (auto)", by: "System" }, { date: "2026-03-05", rate: 0.9228, change: -0.0005, source: "SAP (auto)", by: "System" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "CUR-003", code: "GBP", name: "British Pound Sterling", numericCode: "826", minorUnits: 2, symbol: "\u00A3", countries: "United Kingdom, Jersey, Guernsey, Isle of Man", source: "alevate_catalog", exchangeRate: 0.7891, rateType: "Market Standard", lastUpdated: "3 days ago", lastUpdatedMinutesAgo: 4320, updateFrequency: "Daily (automated)", rateSource: "European Central Bank API", validFrom: "2020-01-01", validTo: null, status: "stale", usageYTD: 247, totalValueYTD: 1200000, avgInvoiceValue: 4858, volatility30d: 2.3, rateMin30d: 0.7654, rateMax30d: 0.8012, entityAssignments: [{ code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active", isDefault: true }], rateHistory: [{ date: "2026-03-06", rate: 0.7891, change: -0.0012, source: "ECB API (auto)", by: "System" }, { date: "2026-03-05", rate: 0.7903, change: 0.0034, source: "ECB API (auto)", by: "System" }, { date: "2026-03-04", rate: 0.7869, change: -0.0023, source: "ECB API (auto)", by: "System" }, { date: "2026-03-03", rate: 0.7892, change: 0.0015, source: "Manual update", by: "John S" }], activity: [{ date: "2026-03-06T10:45:00Z", action: "Rate Updated", user: "System", details: "ECB API auto-update" }, { date: "2026-01-15T10:00:00Z", action: "Activated", user: "Admin", details: "Activated for UK01 entity" }] },
  { id: "CUR-004", code: "JPY", name: "Japanese Yen", numericCode: "392", minorUnits: 0, symbol: "\u00A5", countries: "Japan", source: "alevate_catalog", exchangeRate: 149.23, rateType: "Market Standard", lastUpdated: "5 hours ago", lastUpdatedMinutesAgo: 300, updateFrequency: "Daily (automated)", rateSource: "European Central Bank API", validFrom: "2020-01-01", validTo: null, status: "active", usageYTD: 89, totalValueYTD: 450000, avgInvoiceValue: 5056, volatility30d: 3.1, rateMin30d: 145.80, rateMax30d: 152.40, entityAssignments: [{ code: "JP01", name: "Acme Japan KK", erp: "SAP", status: "active", isDefault: true }, { code: "SG01", name: "Acme Singapore Pte Ltd", erp: "SAP", status: "active" }], rateHistory: [{ date: "2026-03-08", rate: 149.23, change: 0.45, source: "ECB API (auto)", by: "System" }], activity: [{ date: "2026-03-08T05:00:00Z", action: "Rate Updated", user: "System", details: "ECB API auto-update" }] },
  { id: "CUR-005", code: "CAD", name: "Canadian Dollar", numericCode: "124", minorUnits: 2, symbol: "C$", countries: "Canada", source: "erp", sourceErp: "SAP", exchangeRate: 1.3567, rateType: "Market Standard", lastUpdated: "2 hours ago", lastUpdatedMinutesAgo: 120, updateFrequency: "Daily (automated)", rateSource: "SAP S/4HANA", validFrom: "2020-01-01", validTo: null, status: "active", usageYTD: 312, totalValueYTD: 8900000, avgInvoiceValue: 28526, volatility30d: 1.2, rateMin30d: 1.3420, rateMax30d: 1.3710, entityAssignments: [{ code: "CA01", name: "Acme Canada Ltd", erp: "SAP", status: "active", isDefault: true }], rateHistory: [{ date: "2026-03-08", rate: 1.3567, change: 0.0023, source: "SAP (auto)", by: "System" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "CUR-006", code: "CHF", name: "Swiss Franc", numericCode: "756", minorUnits: 2, symbol: "CHF", countries: "Switzerland, Liechtenstein", source: "alevate_catalog", exchangeRate: 0.8821, rateType: "Market Standard", lastUpdated: "1 day ago", lastUpdatedMinutesAgo: 1440, updateFrequency: "Daily (automated)", rateSource: "European Central Bank API", validFrom: "2020-01-01", validTo: null, status: "active", usageYTD: 45, totalValueYTD: 320000, avgInvoiceValue: 7111, volatility30d: 1.5, rateMin30d: 0.8700, rateMax30d: 0.8950, entityAssignments: [{ code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" }], rateHistory: [{ date: "2026-03-07", rate: 0.8821, change: -0.0015, source: "ECB API (auto)", by: "System" }], activity: [{ date: "2026-03-07T10:00:00Z", action: "Rate Updated", user: "System", details: "ECB API auto-update" }] },
  { id: "CUR-007", code: "AUD", name: "Australian Dollar", numericCode: "036", minorUnits: 2, symbol: "A$", countries: "Australia", source: "alevate_catalog", exchangeRate: 1.5432, rateType: "Market Standard", lastUpdated: "6 hours ago", lastUpdatedMinutesAgo: 360, updateFrequency: "Daily (automated)", rateSource: "European Central Bank API", validFrom: "2020-01-01", validTo: null, status: "active", usageYTD: 78, totalValueYTD: 520000, avgInvoiceValue: 6667, volatility30d: 2.0, rateMin30d: 1.5200, rateMax30d: 1.5680, entityAssignments: [{ code: "AU01", name: "Acme Australia Pty Ltd", erp: "NetSuite", status: "active", isDefault: true }], rateHistory: [{ date: "2026-03-08", rate: 1.5432, change: 0.0045, source: "ECB API (auto)", by: "System" }], activity: [{ date: "2026-03-08T04:00:00Z", action: "Rate Updated", user: "System", details: "ECB API auto-update" }] },
  { id: "CUR-008", code: "SGD", name: "Singapore Dollar", numericCode: "702", minorUnits: 2, symbol: "S$", countries: "Singapore", source: "erp", sourceErp: "Oracle", exchangeRate: 1.3421, rateType: "Market Standard", lastUpdated: "4 hours ago", lastUpdatedMinutesAgo: 240, updateFrequency: "Daily (automated)", rateSource: "Oracle EBS", validFrom: "2020-01-01", validTo: null, status: "active", usageYTD: 156, totalValueYTD: 2100000, avgInvoiceValue: 13462, volatility30d: 0.8, rateMin30d: 1.3350, rateMax30d: 1.3490, entityAssignments: [{ code: "SG01", name: "Acme Singapore Pte Ltd", erp: "SAP", status: "active", isDefault: true }], rateHistory: [{ date: "2026-03-08", rate: 1.3421, change: -0.0010, source: "Oracle (auto)", by: "System" }], activity: [{ date: "2026-03-08T06:00:00Z", action: "Rate Updated", user: "System", details: "Synced from Oracle EBS" }] },
  { id: "CUR-009", code: "INR", name: "Indian Rupee", numericCode: "356", minorUnits: 2, symbol: "\u20B9", countries: "India", source: "erp", sourceErp: "Oracle", exchangeRate: 83.42, rateType: "Market Standard", lastUpdated: "3 hours ago", lastUpdatedMinutesAgo: 180, updateFrequency: "Daily (automated)", rateSource: "Oracle EBS", validFrom: "2021-01-01", validTo: null, status: "active", usageYTD: 203, totalValueYTD: 3400000, avgInvoiceValue: 16749, volatility30d: 0.5, rateMin30d: 83.10, rateMax30d: 83.80, entityAssignments: [{ code: "IN01", name: "Acme India Pvt Ltd", erp: "Oracle", status: "active", isDefault: true }], rateHistory: [{ date: "2026-03-08", rate: 83.42, change: 0.12, source: "Oracle (auto)", by: "System" }], activity: [{ date: "2026-03-08T07:00:00Z", action: "Rate Updated", user: "System", details: "Synced from Oracle EBS" }] },
  { id: "CUR-010", code: "BRL", name: "Brazilian Real", numericCode: "986", minorUnits: 2, symbol: "R$", countries: "Brazil", source: "alevate_catalog", exchangeRate: 5.0234, rateType: "Market Standard", lastUpdated: "10 days ago", lastUpdatedMinutesAgo: 14400, updateFrequency: "Daily (automated)", rateSource: "European Central Bank API", validFrom: "2021-06-01", validTo: null, status: "stale", usageYTD: 34, totalValueYTD: 280000, avgInvoiceValue: 8235, volatility30d: 4.2, rateMin30d: 4.8900, rateMax30d: 5.1200, entityAssignments: [{ code: "BR01", name: "Acme Brasil SA", erp: "Oracle", status: "active", isDefault: true }], rateHistory: [{ date: "2026-02-27", rate: 5.0234, change: 0.0456, source: "ECB API (auto)", by: "System" }], activity: [{ date: "2026-02-27T10:00:00Z", action: "Rate Updated", user: "System", details: "ECB API auto-update" }] },
  { id: "CUR-011", code: "AED", name: "UAE Dirham", numericCode: "784", minorUnits: 2, symbol: "AED", countries: "United Arab Emirates", source: "alevate_catalog", exchangeRate: 3.6725, rateType: "Market Standard", lastUpdated: "1 day ago", lastUpdatedMinutesAgo: 1440, updateFrequency: "Daily (automated)", rateSource: "European Central Bank API", validFrom: "2022-01-01", validTo: null, status: "active", usageYTD: 67, totalValueYTD: 890000, avgInvoiceValue: 13284, volatility30d: 0.1, rateMin30d: 3.6720, rateMax30d: 3.6730, entityAssignments: [{ code: "AE01", name: "Acme MEA FZE", erp: "Oracle", status: "active", isDefault: true }], rateHistory: [{ date: "2026-03-07", rate: 3.6725, change: 0, source: "ECB API (auto)", by: "System" }], activity: [{ date: "2026-03-07T10:00:00Z", action: "Rate Updated", user: "System", details: "ECB API auto-update" }] },
  { id: "CUR-012", code: "BTC", name: "Bitcoin", numericCode: "N/A", minorUnits: 8, symbol: "\u20BF", countries: "Global (Cryptocurrency)", source: "user_defined", exchangeRate: 68420.00, rateType: "User-Defined", lastUpdated: "12 hours ago", lastUpdatedMinutesAgo: 720, updateFrequency: "Manual", rateSource: "Manual Entry", validFrom: "2025-06-01", validTo: null, status: "active", usageYTD: 12, totalValueYTD: 340000, avgInvoiceValue: 28333, volatility30d: 8.5, rateMin30d: 62100, rateMax30d: 71200, entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }], rateHistory: [{ date: "2026-03-08", rate: 68420, change: 1240, source: "Manual update", by: "T. Rodriguez" }, { date: "2026-03-05", rate: 67180, change: -2340, source: "Manual update", by: "T. Rodriguez" }], activity: [{ date: "2026-03-08T08:00:00Z", action: "Rate Updated", user: "T. Rodriguez", details: "Manual rate update" }, { date: "2025-06-01T14:00:00Z", action: "Created", user: "Admin", details: "Custom currency added" }] },
  { id: "CUR-013", code: "XAU", name: "Gold (Troy Ounce)", numericCode: "959", minorUnits: 0, symbol: "", countries: "Commodity", source: "alevate_catalog", exchangeRate: 2145.50, rateType: "Market Standard", lastUpdated: "6 hours ago", lastUpdatedMinutesAgo: 360, updateFrequency: "Daily (automated)", rateSource: "European Central Bank API", validFrom: "2020-01-01", validTo: null, status: "active", usageYTD: 0, totalValueYTD: 0, avgInvoiceValue: 0, volatility30d: 3.8, rateMin30d: 2080, rateMax30d: 2190, entityAssignments: [], rateHistory: [{ date: "2026-03-08", rate: 2145.50, change: 12.30, source: "ECB API (auto)", by: "System" }], activity: [{ date: "2026-03-08T04:00:00Z", action: "Rate Updated", user: "System", details: "ECB API auto-update" }] },
  { id: "CUR-014", code: "MXN", name: "Mexican Peso", numericCode: "484", minorUnits: 2, symbol: "Mex$", countries: "Mexico", source: "alevate_catalog", exchangeRate: 17.1234, rateType: "Market Standard", lastUpdated: "1 day ago", lastUpdatedMinutesAgo: 1440, updateFrequency: "Daily (automated)", rateSource: "European Central Bank API", validFrom: "2020-01-01", validTo: null, status: "active", usageYTD: 23, totalValueYTD: 145000, avgInvoiceValue: 6304, volatility30d: 2.7, rateMin30d: 16.8500, rateMax30d: 17.4200, entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }], rateHistory: [{ date: "2026-03-07", rate: 17.1234, change: 0.0567, source: "ECB API (auto)", by: "System" }], activity: [{ date: "2026-03-07T10:00:00Z", action: "Rate Updated", user: "System", details: "ECB API auto-update" }] },
  { id: "CUR-015", code: "USDT", name: "Tether (Stablecoin)", numericCode: "N/A", minorUnits: 2, symbol: "", countries: "Global (Cryptocurrency)", source: "user_defined", exchangeRate: 1.0001, rateType: "User-Defined", lastUpdated: "2 days ago", lastUpdatedMinutesAgo: 2880, updateFrequency: "Manual", rateSource: "Manual Entry", validFrom: "2025-09-01", validTo: null, status: "active", usageYTD: 5, totalValueYTD: 45000, avgInvoiceValue: 9000, volatility30d: 0.02, rateMin30d: 0.9998, rateMax30d: 1.0003, entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }], rateHistory: [{ date: "2026-03-06", rate: 1.0001, change: 0.0001, source: "Manual update", by: "T. Rodriguez" }], activity: [{ date: "2026-03-06T15:00:00Z", action: "Rate Updated", user: "T. Rodriguez", details: "Manual rate update" }, { date: "2025-09-01T10:00:00Z", action: "Created", user: "Admin", details: "Custom stablecoin added" }] },
];

export interface PaymentMethodRecord {
  id: string;
  code: string;
  name: string;
  source: DataSource;
  sourceErp?: string;
  region: string;
  processingDays: number;
  processingFee: number;
  description: string;
  status: "active" | "inactive" | "deprecated";
  usageYTD: number;
  totalValueYTD: number;
  avgTransactionValue: number;
  lastUsedDate: string;
  companyCodes: string[];
  entityAssignments: EntityAssignment[];
  activity: ActivityEntry[];
}

export const paymentMethodsData: PaymentMethodRecord[] = [
  { id: "PM-001", code: "ACH", name: "ACH (Automated Clearing House)", source: "erp", sourceErp: "SAP", region: "US", processingDays: 2, processingFee: 0.25, description: "Standard ACH payment for domestic US transfers", status: "active", usageYTD: 1247, totalValueYTD: 28000000, avgTransactionValue: 22454, lastUsedDate: "2026-03-08", companyCodes: ["US01", "US02"], entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active", isDefault: true }, { code: "US02", name: "Acme Corp US West", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PM-002", code: "WIRE", name: "Wire Transfer", source: "alevate_catalog", region: "Global", processingDays: 1, processingFee: 25.00, description: "International wire transfer via SWIFT network", status: "active", usageYTD: 324, totalValueYTD: 15600000, avgTransactionValue: 48148, lastUsedDate: "2026-03-08", companyCodes: ["US01", "UK01", "DE01", "SG01"], entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" }, { code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" }, { code: "SG01", name: "Acme Singapore Pte Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-01-15T10:00:00Z", action: "Activated", user: "Admin", details: "Activated from catalog" }] },
  { id: "PM-003", code: "CHECK", name: "Check / Cheque", source: "erp", sourceErp: "SAP", region: "Global", processingDays: 7, processingFee: 1.50, description: "Physical check payment", status: "active", usageYTD: 89, totalValueYTD: 890000, avgTransactionValue: 10000, lastUsedDate: "2026-03-05", companyCodes: ["US01", "CA01"], entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "CA01", name: "Acme Canada Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PM-004", code: "SEPA", name: "SEPA Credit Transfer", source: "erp", sourceErp: "SAP", region: "EU", processingDays: 1, processingFee: 0.20, description: "Single Euro Payments Area credit transfer", status: "active", usageYTD: 892, totalValueYTD: 19800000, avgTransactionValue: 22197, lastUsedDate: "2026-03-08", companyCodes: ["DE01", "FR01", "UK01"], entityAssignments: [{ code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active", isDefault: true }, { code: "FR01", name: "Acme France SAS", erp: "SAP", status: "active", isDefault: true }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PM-005", code: "BACS", name: "BACS (UK)", source: "alevate_catalog", region: "UK", processingDays: 3, processingFee: 0.15, description: "UK Bankers' Automated Clearing Service", status: "active", usageYTD: 156, totalValueYTD: 3400000, avgTransactionValue: 21795, lastUsedDate: "2026-03-07", companyCodes: ["UK01"], entityAssignments: [{ code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active", isDefault: true }], activity: [{ date: "2026-02-01T10:00:00Z", action: "Activated", user: "Admin", details: "Activated from catalog for UK01" }] },
  { id: "PM-006", code: "CHAPS", name: "CHAPS (UK Same-Day)", source: "alevate_catalog", region: "UK", processingDays: 0, processingFee: 35.00, description: "UK same-day high-value payment system", status: "active", usageYTD: 45, totalValueYTD: 4500000, avgTransactionValue: 100000, lastUsedDate: "2026-03-06", companyCodes: ["UK01"], entityAssignments: [{ code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-02-01T10:00:00Z", action: "Activated", user: "Admin", details: "Activated from catalog for UK01" }] },
  { id: "PM-007", code: "RTGS", name: "RTGS (Real-Time Gross Settlement)", source: "erp", sourceErp: "Oracle", region: "India", processingDays: 0, processingFee: 5.00, description: "Indian real-time gross settlement system", status: "active", usageYTD: 178, totalValueYTD: 2800000, avgTransactionValue: 15730, lastUsedDate: "2026-03-08", companyCodes: ["IN01"], entityAssignments: [{ code: "IN01", name: "Acme India Pvt Ltd", erp: "Oracle", status: "active", isDefault: true }], activity: [{ date: "2026-03-08T07:00:00Z", action: "ERP Sync", user: "System", details: "Synced from Oracle EBS" }] },
  { id: "PM-008", code: "EFT", name: "EFT (Electronic Funds Transfer)", source: "alevate_catalog", region: "Canada", processingDays: 2, processingFee: 0.30, description: "Canadian electronic funds transfer", status: "active", usageYTD: 98, totalValueYTD: 1200000, avgTransactionValue: 12245, lastUsedDate: "2026-03-07", companyCodes: ["CA01"], entityAssignments: [{ code: "CA01", name: "Acme Canada Ltd", erp: "SAP", status: "active", isDefault: true }], activity: [{ date: "2026-01-20T10:00:00Z", action: "Activated", user: "Admin", details: "Activated from catalog" }] },
  { id: "PM-009", code: "CARD_CORP", name: "Corporate Card", source: "alevate_catalog", region: "Global", processingDays: 1, processingFee: 2.50, description: "Corporate credit card payment", status: "active", usageYTD: 234, totalValueYTD: 1800000, avgTransactionValue: 7692, lastUsedDate: "2026-03-08", companyCodes: ["US01", "UK01", "DE01"], entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-01-01T10:00:00Z", action: "Activated", user: "Admin", details: "Activated from catalog" }] },
  { id: "PM-010", code: "CARD_VIRT", name: "Virtual Card", source: "alevate_catalog", region: "Global", processingDays: 0, processingFee: 1.80, description: "Single-use virtual card for one-time payments", status: "active", usageYTD: 67, totalValueYTD: 450000, avgTransactionValue: 6716, lastUsedDate: "2026-03-06", companyCodes: ["US01"], entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }], activity: [{ date: "2026-02-15T10:00:00Z", action: "Activated", user: "Admin", details: "Activated from catalog" }] },
  { id: "PM-011", code: "CRYPTO_BTC", name: "Bitcoin Payment", source: "user_defined", region: "Global", processingDays: 0, processingFee: 0.50, description: "Cryptocurrency payment via Bitcoin network", status: "active", usageYTD: 12, totalValueYTD: 340000, avgTransactionValue: 28333, lastUsedDate: "2026-03-04", companyCodes: ["US01"], entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }], activity: [{ date: "2025-06-01T14:00:00Z", action: "Created", user: "T. Rodriguez", details: "Custom payment method added" }] },
  { id: "PM-012", code: "INSTANT_BANK", name: "Instant Bank Transfer", source: "user_defined", region: "US", processingDays: 0, processingFee: 0.75, description: "Real-time bank-to-bank transfer via RTP network", status: "active", usageYTD: 34, totalValueYTD: 560000, avgTransactionValue: 16471, lastUsedDate: "2026-03-07", companyCodes: ["US01", "US02"], entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "US02", name: "Acme Corp US West", erp: "SAP", status: "active" }], activity: [{ date: "2025-09-15T10:00:00Z", action: "Created", user: "K. Chen", details: "Custom method added for RTP payments" }] },
];

export interface PaymentTermRecord {
  id: string;
  code: string;
  description: string;
  netDays: number;
  discountPercent: number;
  discountDays: number;
  baselineDate: string;
  gracePeriod: number;
  validFrom: string;
  validTo: string | null;
  status: "active" | "inactive";
  erp: string;
  companyCode: string;
  companyCodes: string[];
  usageYTD: number;
  totalValueYTD: number;
  discountTakenRate: number;
  avgDaysToPayment: number;
  potentialDiscount: number;
  discountRealized: number;
  entityAssignments: EntityAssignment[];
  activity: ActivityEntry[];
}

export const paymentTermsData: PaymentTermRecord[] = [
  { id: "PT-001", code: "NET30", description: "Net 30 Days", netDays: 30, discountPercent: 0, discountDays: 0, baselineDate: "Invoice Date", gracePeriod: 0, validFrom: "2020-01-01", validTo: null, status: "active", erp: "SAP", companyCode: "US01", companyCodes: ["US01", "US02", "CA01", "UK01", "DE01"], usageYTD: 2847, totalValueYTD: 45000000, discountTakenRate: 0, avgDaysToPayment: 28, potentialDiscount: 0, discountRealized: 0, entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active", isDefault: true }, { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PT-002", code: "2/10NET30", description: "2% 10 Days, Net 30", netDays: 30, discountPercent: 2, discountDays: 10, baselineDate: "Invoice Date", gracePeriod: 0, validFrom: "2020-01-01", validTo: null, status: "active", erp: "SAP", companyCode: "US01", companyCodes: ["US01", "US02", "CA01"], usageYTD: 1456, totalValueYTD: 32000000, discountTakenRate: 67, avgDaysToPayment: 12, potentialDiscount: 640000, discountRealized: 428800, entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "US02", name: "Acme Corp US West", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PT-003", code: "NET45", description: "Net 45 Days", netDays: 45, discountPercent: 0, discountDays: 0, baselineDate: "Invoice Date", gracePeriod: 3, validFrom: "2020-01-01", validTo: null, status: "active", erp: "SAP", companyCode: "US01", companyCodes: ["US01", "DE01", "FR01"], usageYTD: 892, totalValueYTD: 18000000, discountTakenRate: 0, avgDaysToPayment: 42, potentialDiscount: 0, discountRealized: 0, entityAssignments: [{ code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active", isDefault: true }, { code: "FR01", name: "Acme France SAS", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PT-004", code: "NET60", description: "Net 60 Days", netDays: 60, discountPercent: 0, discountDays: 0, baselineDate: "Invoice Date", gracePeriod: 5, validFrom: "2020-01-01", validTo: null, status: "active", erp: "SAP", companyCode: "US01", companyCodes: ["US01", "UK01"], usageYTD: 456, totalValueYTD: 12000000, discountTakenRate: 0, avgDaysToPayment: 55, potentialDiscount: 0, discountRealized: 0, entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PT-005", code: "NET90", description: "Net 90 Days", netDays: 90, discountPercent: 0, discountDays: 0, baselineDate: "Invoice Date", gracePeriod: 5, validFrom: "2020-01-01", validTo: null, status: "active", erp: "SAP", companyCode: "US01", companyCodes: ["US01"], usageYTD: 124, totalValueYTD: 5600000, discountTakenRate: 0, avgDaysToPayment: 82, potentialDiscount: 0, discountRealized: 0, entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PT-006", code: "5/15NET45", description: "5% 15 Days, Net 45", netDays: 45, discountPercent: 5, discountDays: 15, baselineDate: "Invoice Date", gracePeriod: 0, validFrom: "2020-01-01", validTo: null, status: "active", erp: "SAP", companyCode: "US01", companyCodes: ["US01", "CA01"], usageYTD: 234, totalValueYTD: 8900000, discountTakenRate: 45, avgDaysToPayment: 18, potentialDiscount: 445000, discountRealized: 200250, entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "CA01", name: "Acme Canada Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PT-007", code: "EOM30", description: "End of Month + 30 Days", netDays: 30, discountPercent: 0, discountDays: 0, baselineDate: "End of Month", gracePeriod: 0, validFrom: "2020-01-01", validTo: null, status: "active", erp: "SAP", companyCode: "DE01", companyCodes: ["DE01", "FR01"], usageYTD: 567, totalValueYTD: 14000000, discountTakenRate: 0, avgDaysToPayment: 35, potentialDiscount: 0, discountRealized: 0, entityAssignments: [{ code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active", isDefault: true }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PT-008", code: "COD", description: "Cash on Delivery", netDays: 0, discountPercent: 0, discountDays: 0, baselineDate: "Delivery Date", gracePeriod: 0, validFrom: "2020-01-01", validTo: null, status: "active", erp: "SAP", companyCode: "US01", companyCodes: ["US01", "IN01"], usageYTD: 45, totalValueYTD: 340000, discountTakenRate: 0, avgDaysToPayment: 0, potentialDiscount: 0, discountRealized: 0, entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "IN01", name: "Acme India Pvt Ltd", erp: "Oracle", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PT-009", code: "NET14", description: "Net 14 Days", netDays: 14, discountPercent: 0, discountDays: 0, baselineDate: "Invoice Date", gracePeriod: 0, validFrom: "2021-01-01", validTo: null, status: "active", erp: "SAP", companyCode: "SG01", companyCodes: ["SG01", "JP01"], usageYTD: 178, totalValueYTD: 2100000, discountTakenRate: 0, avgDaysToPayment: 13, potentialDiscount: 0, discountRealized: 0, entityAssignments: [{ code: "SG01", name: "Acme Singapore Pte Ltd", erp: "SAP", status: "active", isDefault: true }, { code: "JP01", name: "Acme Japan KK", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PT-010", code: "PREPAY", description: "Prepayment Required", netDays: 0, discountPercent: 0, discountDays: 0, baselineDate: "Invoice Date", gracePeriod: 0, validFrom: "2022-01-01", validTo: null, status: "inactive", erp: "SAP", companyCode: "US01", companyCodes: ["US01"], usageYTD: 0, totalValueYTD: 0, discountTakenRate: 0, avgDaysToPayment: 0, potentialDiscount: 0, discountRealized: 0, entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }], activity: [{ date: "2026-01-15T10:00:00Z", action: "Deactivated", user: "R. Patel", details: "Prepayment term no longer used" }] },
];

export interface TaxCodeRecord {
  id: string;
  code: string;
  description: string;
  taxRate: number;
  taxType: "Input" | "Output" | "WHT";
  jurisdiction: string;
  glAccount: string;
  status: "active" | "expired" | "inactive";
  validFrom: string;
  validTo: string | null;
  erp: string;
  companyCode: string;
  companyCodes: string[];
  usageYTD: number;
  totalTaxYTD: number;
  calculationRule: string;
  whtType?: string;
  whtCountry?: string;
  whtRecipientType?: string;
  whtCertificateRequired?: boolean;
  whtMinimumThreshold?: number;
  entityAssignments: EntityAssignment[];
  activity: ActivityEntry[];
}

export const taxCodesData: TaxCodeRecord[] = [
  { id: "TC-001", code: "I1", description: "Input Tax Standard Rate", taxRate: 19, taxType: "Input", jurisdiction: "Germany", glAccount: "154000", status: "active", validFrom: "2020-01-01", validTo: null, erp: "SAP", companyCode: "DE01", companyCodes: ["DE01", "FR01"], usageYTD: 1892, totalTaxYTD: 4200000, calculationRule: "Gross Amount x Rate", entityAssignments: [{ code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active", isDefault: true }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "TC-002", code: "I2", description: "Input Tax Reduced Rate", taxRate: 7, taxType: "Input", jurisdiction: "Germany", glAccount: "154010", status: "active", validFrom: "2020-01-01", validTo: null, erp: "SAP", companyCode: "DE01", companyCodes: ["DE01"], usageYTD: 456, totalTaxYTD: 340000, calculationRule: "Gross Amount x Rate", entityAssignments: [{ code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "TC-003", code: "O1", description: "Output Tax Standard Rate", taxRate: 19, taxType: "Output", jurisdiction: "Germany", glAccount: "175000", status: "active", validFrom: "2020-01-01", validTo: null, erp: "SAP", companyCode: "DE01", companyCodes: ["DE01", "FR01"], usageYTD: 1234, totalTaxYTD: 3100000, calculationRule: "Gross Amount x Rate", entityAssignments: [{ code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" }, { code: "FR01", name: "Acme France SAS", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "TC-004", code: "V0", description: "US Sales Tax - Standard", taxRate: 8.25, taxType: "Input", jurisdiction: "United States - TX", glAccount: "210100", status: "active", validFrom: "2020-01-01", validTo: null, erp: "SAP", companyCode: "US01", companyCodes: ["US01", "US02"], usageYTD: 2341, totalTaxYTD: 5800000, calculationRule: "Net Amount x Rate", entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active", isDefault: true }, { code: "US02", name: "Acme Corp US West", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "TC-005", code: "V1", description: "UK VAT Standard Rate", taxRate: 20, taxType: "Input", jurisdiction: "United Kingdom", glAccount: "230100", status: "active", validFrom: "2020-01-01", validTo: null, erp: "SAP", companyCode: "UK01", companyCodes: ["UK01"], usageYTD: 789, totalTaxYTD: 2400000, calculationRule: "Net Amount x Rate", entityAssignments: [{ code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active", isDefault: true }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "TC-006", code: "W1", description: "WHT - India TDS 10%", taxRate: 10, taxType: "WHT", jurisdiction: "India", glAccount: "240200", status: "active", validFrom: "2021-01-01", validTo: null, erp: "Oracle", companyCode: "IN01", companyCodes: ["IN01"], usageYTD: 203, totalTaxYTD: 340000, calculationRule: "Gross Amount x Rate (deducted at source)", whtType: "Statutory Rate", whtCountry: "India", whtRecipientType: "Company", whtCertificateRequired: true, whtMinimumThreshold: 0, entityAssignments: [{ code: "IN01", name: "Acme India Pvt Ltd", erp: "Oracle", status: "active", isDefault: true }], activity: [{ date: "2026-03-08T07:00:00Z", action: "ERP Sync", user: "System", details: "Synced from Oracle EBS" }] },
  { id: "TC-007", code: "W2", description: "WHT - Brazil ISS 5%", taxRate: 5, taxType: "WHT", jurisdiction: "Brazil", glAccount: "240300", status: "active", validFrom: "2021-06-01", validTo: null, erp: "Oracle", companyCode: "BR01", companyCodes: ["BR01"], usageYTD: 34, totalTaxYTD: 14000, calculationRule: "Service Amount x Rate", whtType: "1099-MISC", whtCountry: "Brazil", whtRecipientType: "Company", whtCertificateRequired: false, whtMinimumThreshold: 600, entityAssignments: [{ code: "BR01", name: "Acme Brasil SA", erp: "Oracle", status: "active", isDefault: true }], activity: [{ date: "2026-03-08T07:00:00Z", action: "ERP Sync", user: "System", details: "Synced from Oracle EBS" }] },
  { id: "TC-008", code: "V2", description: "Singapore GST 9%", taxRate: 9, taxType: "Input", jurisdiction: "Singapore", glAccount: "250100", status: "active", validFrom: "2024-01-01", validTo: null, erp: "SAP", companyCode: "SG01", companyCodes: ["SG01"], usageYTD: 156, totalTaxYTD: 189000, calculationRule: "Net Amount x Rate", entityAssignments: [{ code: "SG01", name: "Acme Singapore Pte Ltd", erp: "SAP", status: "active", isDefault: true }], activity: [{ date: "2024-01-01T00:00:00Z", action: "Rate Updated", user: "System", details: "Rate changed from 8% to 9% per 2024 budget" }, { date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "TC-009", code: "E0", description: "Tax Exempt", taxRate: 0, taxType: "Input", jurisdiction: "Global", glAccount: "N/A", status: "active", validFrom: "2020-01-01", validTo: null, erp: "SAP", companyCode: "US01", companyCodes: ["US01", "UK01", "DE01", "CA01", "SG01"], usageYTD: 567, totalTaxYTD: 0, calculationRule: "No tax applied", entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "TC-010", code: "I3", description: "Input Tax - Expired 2025", taxRate: 16, taxType: "Input", jurisdiction: "Germany", glAccount: "154020", status: "expired", validFrom: "2020-07-01", validTo: "2025-12-31", erp: "SAP", companyCode: "DE01", companyCodes: ["DE01"], usageYTD: 0, totalTaxYTD: 0, calculationRule: "Gross Amount x Rate", entityAssignments: [{ code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" }], activity: [{ date: "2025-12-31T00:00:00Z", action: "Expired", user: "System", details: "Tax code expired per valid-to date" }] },
];

export interface OrderNumberRecord {
  id: string;
  orderNumber: string;
  orderType: string;
  projectCode: string;
  description: string;
  responsiblePerson: string;
  budget: number;
  budgetConsumed: number;
  status: "active" | "closed" | "over_budget";
  validFrom: string;
  validTo: string | null;
  erp: string;
  companyCode: string;
  companyCodes: string[];
  usageYTD: number;
  totalSpendYTD: number;
  costCenterLink: string;
  entityAssignments: EntityAssignment[];
  activity: ActivityEntry[];
}

export const orderNumbersData: OrderNumberRecord[] = [
  { id: "ON-001", orderNumber: "800100", orderType: "Internal", projectCode: "PRJ-2026-001", description: "Digital Transformation Initiative", responsiblePerson: "Sarah Johnson", budget: 2500000, budgetConsumed: 1875000, status: "active", validFrom: "2026-01-01", validTo: "2026-12-31", erp: "SAP", companyCode: "US01", companyCodes: ["US01", "US02"], usageYTD: 342, totalSpendYTD: 1875000, costCenterLink: "CC-1100", entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }, { date: "2026-02-28T10:00:00Z", action: "Budget Review", user: "S. Johnson", details: "75% consumed at month 2 - flagged for review" }] },
  { id: "ON-002", orderNumber: "800200", orderType: "Internal", projectCode: "PRJ-2026-002", description: "Office Renovation - HQ Building", responsiblePerson: "Mike Chen", budget: 450000, budgetConsumed: 180000, status: "active", validFrom: "2026-01-15", validTo: "2026-06-30", erp: "SAP", companyCode: "US01", companyCodes: ["US01"], usageYTD: 45, totalSpendYTD: 180000, costCenterLink: "CC-1200", entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "ON-003", orderNumber: "800300", orderType: "Investment", projectCode: "PRJ-2025-008", description: "ERP Migration - Phase 2", responsiblePerson: "Lisa Park", budget: 5000000, budgetConsumed: 5234000, status: "over_budget", validFrom: "2025-06-01", validTo: "2026-06-30", erp: "SAP", companyCode: "US01", companyCodes: ["US01", "UK01", "DE01"], usageYTD: 156, totalSpendYTD: 2100000, costCenterLink: "CC-1300", entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" }, { code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }, { date: "2026-03-01T14:00:00Z", action: "Over Budget", user: "System", details: "Budget exceeded by $234K (4.7%)" }] },
  { id: "ON-004", orderNumber: "800400", orderType: "Maintenance", projectCode: "PRJ-2026-005", description: "Annual IT Infrastructure Maintenance", responsiblePerson: "David Kim", budget: 800000, budgetConsumed: 320000, status: "active", validFrom: "2026-01-01", validTo: "2026-12-31", erp: "SAP", companyCode: "US01", companyCodes: ["US01", "CA01"], usageYTD: 89, totalSpendYTD: 320000, costCenterLink: "CC-1400", entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "CA01", name: "Acme Canada Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "ON-005", orderNumber: "800500", orderType: "Internal", projectCode: "PRJ-2026-010", description: "Marketing Campaign - Q1 Launch", responsiblePerson: "Emma Wilson", budget: 350000, budgetConsumed: 290000, status: "active", validFrom: "2026-01-01", validTo: "2026-03-31", erp: "SAP", companyCode: "US01", companyCodes: ["US01"], usageYTD: 67, totalSpendYTD: 290000, costCenterLink: "CC-1500", entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "ON-006", orderNumber: "800600", orderType: "Investment", projectCode: "PRJ-2026-012", description: "New Warehouse Construction - DE", responsiblePerson: "Hans Mueller", budget: 3200000, budgetConsumed: 890000, status: "active", validFrom: "2026-02-01", validTo: "2027-06-30", erp: "SAP", companyCode: "DE01", companyCodes: ["DE01"], usageYTD: 34, totalSpendYTD: 890000, costCenterLink: "CC-2100", entityAssignments: [{ code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "ON-007", orderNumber: "800700", orderType: "Internal", projectCode: "PRJ-2025-003", description: "Legacy System Decommission", responsiblePerson: "Raj Patel", budget: 120000, budgetConsumed: 120000, status: "closed", validFrom: "2025-01-01", validTo: "2025-12-31", erp: "SAP", companyCode: "US01", companyCodes: ["US01", "IN01"], usageYTD: 0, totalSpendYTD: 0, costCenterLink: "CC-1300", entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "IN01", name: "Acme India Pvt Ltd", erp: "Oracle", status: "active" }], activity: [{ date: "2025-12-31T00:00:00Z", action: "Closed", user: "System", details: "Order closed - project completed" }] },
  { id: "ON-008", orderNumber: "800800", orderType: "Maintenance", projectCode: "PRJ-2026-015", description: "Compliance Audit Support", responsiblePerson: "Anna Lee", budget: 200000, budgetConsumed: 45000, status: "active", validFrom: "2026-01-01", validTo: "2026-12-31", erp: "SAP", companyCode: "US01", companyCodes: ["US01", "UK01", "SG01"], usageYTD: 12, totalSpendYTD: 45000, costCenterLink: "CC-1600", entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" }, { code: "SG01", name: "Acme Singapore Pte Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
];

export interface WBSElementRecord {
  id: string;
  wbsCode: string;
  description: string;
  hierarchyLevel: number;
  parentWBS: string | null;
  responsiblePM: string;
  budget: number;
  budgetConsumed: number;
  status: "active" | "completed" | "on_hold" | "critical";
  validFrom: string;
  validTo: string | null;
  erp: string;
  companyCode: string;
  companyCodes: string[];
  usageYTD: number;
  totalSpendYTD: number;
  milestones: string[];
  entityAssignments: EntityAssignment[];
  activity: ActivityEntry[];
}

export const wbsElementsData: WBSElementRecord[] = [
  { id: "WBS-001", wbsCode: "P-2026-001", description: "ERP Modernization Program", hierarchyLevel: 1, parentWBS: null, responsiblePM: "Lisa Park", budget: 8500000, budgetConsumed: 3200000, status: "active", validFrom: "2026-01-01", validTo: "2027-12-31", erp: "SAP", companyCode: "US01", companyCodes: ["US01", "UK01", "DE01"], usageYTD: 234, totalSpendYTD: 3200000, milestones: ["Design Complete", "Phase 1 Go-Live", "Phase 2 Go-Live"], entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" }, { code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "WBS-002", wbsCode: "P-2026-001.1", description: "SAP S/4HANA Migration - US", hierarchyLevel: 2, parentWBS: "P-2026-001", responsiblePM: "Lisa Park", budget: 3500000, budgetConsumed: 1800000, status: "active", validFrom: "2026-01-01", validTo: "2026-12-31", erp: "SAP", companyCode: "US01", companyCodes: ["US01"], usageYTD: 145, totalSpendYTD: 1800000, milestones: ["Blueprint", "Build", "Test", "Go-Live"], entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }, { date: "2026-02-28T10:00:00Z", action: "Milestone Complete", user: "L. Park", details: "Blueprint phase completed" }] },
  { id: "WBS-003", wbsCode: "P-2026-001.2", description: "Oracle EBS Upgrade - APAC", hierarchyLevel: 2, parentWBS: "P-2026-001", responsiblePM: "Raj Patel", budget: 2500000, budgetConsumed: 800000, status: "active", validFrom: "2026-03-01", validTo: "2027-06-30", erp: "SAP", companyCode: "SG01", companyCodes: ["SG01", "IN01", "JP01"], usageYTD: 56, totalSpendYTD: 800000, milestones: ["Requirements", "Development", "UAT", "Go-Live"], entityAssignments: [{ code: "SG01", name: "Acme Singapore Pte Ltd", erp: "SAP", status: "active" }, { code: "IN01", name: "Acme India Pvt Ltd", erp: "Oracle", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "WBS-004", wbsCode: "P-2026-002", description: "Global Compliance Program", hierarchyLevel: 1, parentWBS: null, responsiblePM: "Anna Lee", budget: 1200000, budgetConsumed: 450000, status: "active", validFrom: "2026-01-01", validTo: "2026-12-31", erp: "SAP", companyCode: "US01", companyCodes: ["US01", "UK01", "DE01", "SG01"], usageYTD: 89, totalSpendYTD: 450000, milestones: ["Assessment", "Implementation", "Audit"], entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "WBS-005", wbsCode: "P-2026-003", description: "New Product Launch - Alpha", hierarchyLevel: 1, parentWBS: null, responsiblePM: "Emma Wilson", budget: 950000, budgetConsumed: 920000, status: "critical", validFrom: "2025-09-01", validTo: "2026-04-30", erp: "SAP", companyCode: "US01", companyCodes: ["US01", "CA01"], usageYTD: 67, totalSpendYTD: 420000, milestones: ["Prototype", "Testing", "Launch"], entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "CA01", name: "Acme Canada Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-05T10:00:00Z", action: "Budget Alert", user: "System", details: "96.8% budget consumed - critical threshold reached" }, { date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "WBS-006", wbsCode: "P-2026-004", description: "Warehouse Automation - DE", hierarchyLevel: 1, parentWBS: null, responsiblePM: "Hans Mueller", budget: 4200000, budgetConsumed: 1100000, status: "active", validFrom: "2026-02-01", validTo: "2027-12-31", erp: "SAP", companyCode: "DE01", companyCodes: ["DE01"], usageYTD: 34, totalSpendYTD: 1100000, milestones: ["Design", "Equipment Order", "Installation", "Testing", "Go-Live"], entityAssignments: [{ code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "WBS-007", wbsCode: "P-2025-005", description: "Legacy CRM Replacement", hierarchyLevel: 1, parentWBS: null, responsiblePM: "Mike Chen", budget: 600000, budgetConsumed: 600000, status: "completed", validFrom: "2025-01-01", validTo: "2025-12-31", erp: "SAP", companyCode: "US01", companyCodes: ["US01"], usageYTD: 0, totalSpendYTD: 0, milestones: ["Complete"], entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }], activity: [{ date: "2025-12-15T10:00:00Z", action: "Completed", user: "M. Chen", details: "Project completed on budget" }] },
  { id: "WBS-008", wbsCode: "P-2026-001.3", description: "Data Migration & Integration", hierarchyLevel: 2, parentWBS: "P-2026-001", responsiblePM: "David Kim", budget: 2500000, budgetConsumed: 600000, status: "on_hold", validFrom: "2026-06-01", validTo: "2027-06-30", erp: "SAP", companyCode: "US01", companyCodes: ["US01", "UK01"], usageYTD: 12, totalSpendYTD: 600000, milestones: ["Data Assessment", "Migration Plan", "Execution", "Validation"], entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-01T14:00:00Z", action: "Put On Hold", user: "L. Park", details: "Waiting for Phase 1 completion before starting data migration" }, { date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
];

export interface CostCenterRecord {
  id: string;
  costCenterCode: string;
  description: string;
  department: string;
  responsiblePerson?: string;
  primaryCompanyCode: string;
  validFrom?: string;
  validTo?: string | null;
  financialEntity?: string;
  costCenterStatus: "Active" | "Inactive";
  erpSystemId: "SAP" | "Oracle" | "NetSuite" | "D365" | "Infor" | "Odoo";
  lastSyncedAt: string;
  entityAssignments: { entityCode: string; entityName: string; erpSystemId: string; status: "Active" | "Inactive" }[];
  budgetAmount?: number;
  budgetPeriod?: "Annual" | "Quarterly" | "Monthly";
  budgetConsumed?: number;
  usageYtd: number;
  totalSpendYtd: number;
  avgTransaction: number;
  lastUsed?: string;
  recentPostings: { invoiceNumber: string; date: string; amount: number; postedBy: string }[];
  activity: ActivityEntry[];
}

export const costCentersData: CostCenterRecord[] = [
  {
    id: "CC-001", costCenterCode: "CC-1100", description: "Finance & Accounting", department: "Finance", responsiblePerson: "John Smith",
    primaryCompanyCode: "US01", validFrom: "2019-12-31", validTo: null, financialEntity: "1000",
    costCenterStatus: "Active", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T08:30:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Active" },
      { entityCode: "US02", entityName: "Acme Corp US West", erpSystemId: "SAP", status: "Active" },
    ],
    budgetAmount: 15000000, budgetPeriod: "Annual", budgetConsumed: 12500000,
    usageYtd: 1456, totalSpendYtd: 12500000, avgTransaction: 9000, lastUsed: "2026-03-07",
    recentPostings: [
      { invoiceNumber: "INV-2026-0892", date: "2026-03-07", amount: 32000, postedBy: "System" },
      { invoiceNumber: "INV-2026-0887", date: "2026-03-06", amount: 20000, postedBy: "System" },
      { invoiceNumber: "INV-2026-0882", date: "2026-03-06", amount: 9000, postedBy: "J. Martinez" },
      { invoiceNumber: "INV-2026-0875", date: "2026-03-05", amount: 15000, postedBy: "System" },
      { invoiceNumber: "INV-2026-0861", date: "2026-03-04", amount: 8500, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T08:30:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
      { date: "2026-03-01T14:30:00Z", action: "Budget Updated", user: "Mohanraja S.", details: "Budget updated — Amount set to $15.0M Annual" },
    ],
  },
  {
    id: "CC-002", costCenterCode: "CC-1200", description: "Information Technology", department: "IT", responsiblePerson: "Sarah Johnson",
    primaryCompanyCode: "US01", validFrom: "2019-12-31", validTo: null, financialEntity: "1000",
    costCenterStatus: "Active", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T08:30:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Active" },
      { entityCode: "US02", entityName: "Acme Corp US West", erpSystemId: "SAP", status: "Active" },
      { entityCode: "CA01", entityName: "Acme Canada Ltd", erpSystemId: "SAP", status: "Active" },
    ],
    budgetAmount: 32000000, budgetPeriod: "Annual", budgetConsumed: 28000000,
    usageYtd: 892, totalSpendYtd: 28000000, avgTransaction: 31389, lastUsed: "2026-03-07",
    recentPostings: [
      { invoiceNumber: "INV-2026-0890", date: "2026-03-07", amount: 45000, postedBy: "System" },
      { invoiceNumber: "INV-2026-0878", date: "2026-03-06", amount: 28000, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T08:30:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "CC-003", costCenterCode: "CC-1300", description: "Research & Development", department: "R&D", responsiblePerson: "Lisa Park",
    primaryCompanyCode: "US01", validFrom: "2020-01-01", validTo: null, financialEntity: "1000",
    costCenterStatus: "Active", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T08:30:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Active" },
      { entityCode: "UK01", entityName: "Acme Corp UK Ltd", erpSystemId: "SAP", status: "Active" },
      { entityCode: "DE01", entityName: "Acme GmbH Germany", erpSystemId: "SAP", status: "Active" },
    ],
    budgetAmount: 20000000, budgetPeriod: "Annual", budgetConsumed: 18500000,
    usageYtd: 341, totalSpendYtd: 18500000, avgTransaction: 54252, lastUsed: "2026-03-07",
    recentPostings: [
      { invoiceNumber: "INV-2026-0885", date: "2026-03-07", amount: 52000, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T08:30:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "CC-004", costCenterCode: "CC-1400", description: "Human Resources", department: "HR", responsiblePerson: "Emma Wilson",
    primaryCompanyCode: "US01", validFrom: "2019-12-31", validTo: null, financialEntity: "1000",
    costCenterStatus: "Active", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T08:30:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Active" },
    ],
    budgetAmount: 5000000, budgetPeriod: "Annual", budgetConsumed: 4200000,
    usageYtd: 189, totalSpendYtd: 4200000, avgTransaction: 22222, lastUsed: "2026-03-06",
    recentPostings: [
      { invoiceNumber: "INV-2026-0870", date: "2026-03-06", amount: 18000, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T08:30:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "CC-005", costCenterCode: "CC-1500", description: "Marketing & Communications", department: "Marketing", responsiblePerson: "Mike Chen",
    primaryCompanyCode: "US01", validFrom: "2020-03-01", validTo: null, financialEntity: "1000",
    costCenterStatus: "Active", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T08:30:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Active" },
      { entityCode: "CA01", entityName: "Acme Canada Ltd", erpSystemId: "SAP", status: "Active" },
    ],
    budgetAmount: 10000000, budgetPeriod: "Annual", budgetConsumed: 10800000,
    usageYtd: 412, totalSpendYtd: 10800000, avgTransaction: 26214, lastUsed: "2026-03-07",
    recentPostings: [
      { invoiceNumber: "INV-2026-0888", date: "2026-03-07", amount: 35000, postedBy: "System" },
      { invoiceNumber: "INV-2026-0872", date: "2026-03-05", amount: 22000, postedBy: "K. Chen" },
    ],
    activity: [
      { date: "2026-03-10T08:30:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
      { date: "2026-03-07T10:00:00Z", action: "Budget Overrun", user: "System", details: "Budget overrun detected — $10.8M consumed of $10.0M (108%)" },
    ],
  },
  {
    id: "CC-006", costCenterCode: "CC-2100", description: "EMEA Operations", department: "Operations", responsiblePerson: "James Wheeler",
    primaryCompanyCode: "UK01", validFrom: "2021-01-01", validTo: null, financialEntity: "Primary Ledger",
    costCenterStatus: "Active", erpSystemId: "Oracle", lastSyncedAt: "2026-03-10T08:30:00Z",
    entityAssignments: [
      { entityCode: "UK01", entityName: "Acme Corp UK Ltd", erpSystemId: "Oracle", status: "Active" },
      { entityCode: "DE01", entityName: "Acme GmbH Germany", erpSystemId: "Oracle", status: "Active" },
    ],
    budgetAmount: 8000000, budgetPeriod: "Annual", budgetConsumed: 3400000,
    usageYtd: 178, totalSpendYtd: 3400000, avgTransaction: 19101, lastUsed: "2026-03-05",
    recentPostings: [
      { invoiceNumber: "INV-2026-0860", date: "2026-03-05", amount: 19000, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T08:30:00Z", action: "ERP Sync", user: "System", details: "Synced from Oracle Cloud" },
    ],
  },
  {
    id: "CC-007", costCenterCode: "CC-3100", description: "APAC Sales", department: "Sales", responsiblePerson: "Aiko Tanaka",
    primaryCompanyCode: "SG01", validFrom: "2022-04-01", validTo: null, financialEntity: "Acme Singapore Pte Ltd",
    costCenterStatus: "Active", erpSystemId: "NetSuite", lastSyncedAt: "2026-03-10T08:30:00Z",
    entityAssignments: [
      { entityCode: "SG01", entityName: "Acme Singapore Pte Ltd", erpSystemId: "NetSuite", status: "Active" },
    ],
    usageYtd: 67, totalSpendYtd: 1200000, avgTransaction: 17910, lastUsed: "2026-03-04",
    recentPostings: [
      { invoiceNumber: "INV-2026-0850", date: "2026-03-04", amount: 15000, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T08:30:00Z", action: "ERP Sync", user: "System", details: "Synced from NetSuite" },
    ],
  },
  {
    id: "CC-008", costCenterCode: "CC-1600", description: "Legal & Compliance", department: "Legal", responsiblePerson: "Anna Lee",
    primaryCompanyCode: "US01", validFrom: "2019-12-31", validTo: null, financialEntity: "1000",
    costCenterStatus: "Active", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T08:30:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Active" },
      { entityCode: "UK01", entityName: "Acme Corp UK Ltd", erpSystemId: "SAP", status: "Active" },
      { entityCode: "SG01", entityName: "Acme Singapore Pte Ltd", erpSystemId: "SAP", status: "Active" },
    ],
    budgetAmount: 4000000, budgetPeriod: "Annual", budgetConsumed: 3400000,
    usageYtd: 94, totalSpendYtd: 3400000, avgTransaction: 36170, lastUsed: "2026-03-05",
    recentPostings: [
      { invoiceNumber: "INV-2026-0858", date: "2026-03-05", amount: 38000, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T08:30:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "CC-009", costCenterCode: "CC-1700", description: "Facilities Management", department: "Facilities", responsiblePerson: "David Okonkwo",
    primaryCompanyCode: "US01", validFrom: "2019-12-31", validTo: null, financialEntity: "1000",
    costCenterStatus: "Active", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T08:30:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Active" },
    ],
    budgetAmount: 3000000, budgetPeriod: "Annual", budgetConsumed: 890000,
    usageYtd: 12, totalSpendYtd: 890000, avgTransaction: 74167, lastUsed: "2026-01-14",
    recentPostings: [
      { invoiceNumber: "INV-2026-0412", date: "2026-01-14", amount: 72000, postedBy: "System" },
    ],
    activity: [
      { date: "2026-03-10T08:30:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "CC-010", costCenterCode: "CC-1800", description: "Corporate Development", department: "Strategy", responsiblePerson: "Rachel Torres",
    primaryCompanyCode: "US01", validFrom: "2023-01-01", validTo: "2025-12-31", financialEntity: "1000",
    costCenterStatus: "Inactive", erpSystemId: "SAP", lastSyncedAt: "2026-03-10T08:30:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ", erpSystemId: "SAP", status: "Inactive" },
    ],
    usageYtd: 0, totalSpendYtd: 0, avgTransaction: 0, lastUsed: "2025-11-30",
    recentPostings: [],
    activity: [
      { date: "2026-03-10T08:30:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
      { date: "2026-01-01T00:00:00Z", action: "Cost Center Deactivated", user: "System", details: "Cost center deactivated in ERP — valid to date 2025-12-31 has passed" },
    ],
  },
];

export interface ProfitCenterRecord {
  id: string;
  profitCenterCode: string;
  description: string;
  controllingArea: string;
  segment: string;
  responsiblePerson: string;
  companyCode: string;
  companyCodes: string[];
  status: "active" | "inactive" | "blocked";
  validFrom: string;
  validTo: string | null;
  erp: string;
  usageYTD: number;
  totalRevenueYTD: number;
  totalCostYTD: number;
  profitMargin: number;
  budgetAmount: number | null;
  lastUsedDate: string;
  entityAssignments: EntityAssignment[];
  activity: ActivityEntry[];
}

export const profitCentersData: ProfitCenterRecord[] = [
  { id: "PC-001", profitCenterCode: "PC-NA-001", description: "North America Region", controllingArea: "1000", segment: "Americas", responsiblePerson: "John Smith", companyCode: "US01", companyCodes: ["US01", "US02", "CA01"], status: "active", validFrom: "2020-01-01", validTo: null, erp: "SAP", usageYTD: 3421, totalRevenueYTD: 125000000, totalCostYTD: 98000000, profitMargin: 21.6, budgetAmount: 135000000,  lastUsedDate: "2026-03-08", entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "US02", name: "Acme Corp US West", erp: "SAP", status: "active" }, { code: "CA01", name: "Acme Canada Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PC-002", profitCenterCode: "PC-EU-001", description: "Europe Region", controllingArea: "2000", segment: "EMEA", responsiblePerson: "Hans Mueller", companyCode: "DE01", companyCodes: ["DE01", "FR01", "UK01"], status: "active", validFrom: "2020-01-01", validTo: null, erp: "SAP", usageYTD: 2156, totalRevenueYTD: 89000000, totalCostYTD: 72000000, profitMargin: 19.1, budgetAmount: 95000000,  lastUsedDate: "2026-03-08", entityAssignments: [{ code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" }, { code: "FR01", name: "Acme France SAS", erp: "SAP", status: "active" }, { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PC-003", profitCenterCode: "PC-APAC-001", description: "Asia Pacific Region", controllingArea: "3000", segment: "APAC", responsiblePerson: "Raj Patel", companyCode: "SG01", companyCodes: ["SG01", "IN01", "JP01", "AU01"], status: "active", validFrom: "2020-01-01", validTo: null, erp: "SAP", usageYTD: 1245, totalRevenueYTD: 56000000, totalCostYTD: 48000000, profitMargin: 14.3, budgetAmount: 65000000,  lastUsedDate: "2026-03-08", entityAssignments: [{ code: "SG01", name: "Acme Singapore Pte Ltd", erp: "SAP", status: "active" }, { code: "IN01", name: "Acme India Pvt Ltd", erp: "Oracle", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PC-004", profitCenterCode: "PC-PROD-001", description: "Product Division", controllingArea: "1000", segment: "Products", responsiblePerson: "Lisa Park", companyCode: "US01", companyCodes: ["US01", "DE01"], status: "active", validFrom: "2020-01-01", validTo: null, erp: "SAP", usageYTD: 1890, totalRevenueYTD: 78000000, totalCostYTD: 58000000, profitMargin: 25.6, budgetAmount: 85000000,  lastUsedDate: "2026-03-08", entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PC-005", profitCenterCode: "PC-SVC-001", description: "Services Division", controllingArea: "1000", segment: "Services", responsiblePerson: "Emma Wilson", companyCode: "US01", companyCodes: ["US01", "UK01", "SG01"], status: "active", validFrom: "2020-01-01", validTo: null, erp: "SAP", usageYTD: 967, totalRevenueYTD: 45000000, totalCostYTD: 38000000, profitMargin: 15.6, budgetAmount: 50000000,  lastUsedDate: "2026-03-07", entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" }, { code: "SG01", name: "Acme Singapore Pte Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PC-006", profitCenterCode: "PC-DIG-001", description: "Digital Solutions", controllingArea: "1000", segment: "Digital", responsiblePerson: "Sarah Johnson", companyCode: "US01", companyCodes: ["US01", "CA01"], status: "active", validFrom: "2023-01-01", validTo: null, erp: "SAP", usageYTD: 456, totalRevenueYTD: 22000000, totalCostYTD: 15000000, profitMargin: 31.8, budgetAmount: 25000000,  lastUsedDate: "2026-03-06", entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }, { code: "CA01", name: "Acme Canada Ltd", erp: "SAP", status: "active" }], activity: [{ date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" }] },
  { id: "PC-007", profitCenterCode: "PC-MEA-001", description: "Middle East & Africa", controllingArea: "4000", segment: "MEA", responsiblePerson: "David Kim", companyCode: "AE01", companyCodes: ["AE01"], status: "active", validFrom: "2022-01-01", validTo: null, erp: "Oracle", usageYTD: 189, totalRevenueYTD: 12000000, totalCostYTD: 10500000, profitMargin: 12.5, budgetAmount: 15000000,  lastUsedDate: "2026-03-05", entityAssignments: [{ code: "AE01", name: "Acme MEA FZE", erp: "Oracle", status: "active" }], activity: [{ date: "2026-03-08T07:00:00Z", action: "ERP Sync", user: "System", details: "Synced from Oracle EBS" }] },
  { id: "PC-008", profitCenterCode: "PC-LEGACY", description: "Legacy Profit Center", controllingArea: "1000", segment: "Legacy", responsiblePerson: "N/A", companyCode: "US01", companyCodes: ["US01"], status: "inactive", validFrom: "2018-01-01", validTo: "2025-12-31", erp: "SAP", usageYTD: 0, totalRevenueYTD: 0, totalCostYTD: 0, profitMargin: 0, budgetAmount: null,  lastUsedDate: "2025-03-15", entityAssignments: [{ code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" }], activity: [{ date: "2025-12-31T00:00:00Z", action: "Deactivated", user: "System", details: "Legacy profit center deactivated" }] },
];

export type EntityType = "Company Code" | "Legal Entity" | "Subsidiary" | "Business Unit" | "Branch" | "Controlling Area";
export type EntityStatus = "Active" | "Inactive" | "Blocked";

export interface EntityAddress {
  houseNumber: string;
  street: string;
  district: string | null;
  city: string;
  postalCode: string;
  regionCode: string | null;
  country: string;
}

export interface VATRegistration {
  country: string;
  vatNumber: string;
  source: "erp" | "alevate";
  status: "Active" | "Inactive";
}

export interface APContact {
  name: string;
  role: string;
  email: string;
  phone: string;
}

export interface InternalNote {
  text: string;
  author: string;
  createdAt: string;
}

export interface ActivityEvent {
  timestamp: string;
  type: "sync" | "edit" | "tax_reveal" | "system" | "note";
  title: string;
  detail: string;
  user?: string;
  color: "grey" | "amber" | "green" | "red";
}

export interface Entity {
  id: string;
  entityCode: string;
  entityName: string;
  legalName: string;
  tradingName: string | null;
  erpSystemId: "SAP" | "Oracle" | "NetSuite" | "D365" | "Infor" | "Odoo";
  country: string;
  countryCode: string;
  currency: string;
  entityType: EntityType;
  entityStatus: EntityStatus;
  parentEntityCode: string | null;
  subsidiaryCount: number;
  registrationNumber?: string;
  incorporationDate?: string;
  industry?: string;
  address: EntityAddress;
  taxId: string;
  taxIdType: string;
  vatRegistrationNumber: string | null;
  viesVerified?: "Verified" | "Unverified" | "N/A";
  vatRegistrations: VATRegistration[];
  chartOfAccounts: string;
  fiscalYearVariant: string;
  currentPostingPeriod: string;
  controllingArea: string;
  localCurrency: string;
  groupCurrency: string;
  houseBank: string;
  paymentMethods: string[];
  defaultPaymentTerms: string;
  reconciliationAccount?: string;
  paymentBlockIndicator: string | null;
  invoicesYtd: number;
  spendYtd: number;
  openPOs: number;
  openPOValue: number;
  lastSyncedAt: string;
  logo: string | null;
  internalNotes: InternalNote[];
  apContacts: APContact[];
  activity: ActivityEvent[];
  erpDeepLink?: string | null;
  taxIdVerified?: "Verified" | "Unverified" | "Failed";
  sanctionsScreening?: "Clear" | "Flagged" | "Pending";
  annualFilingStatus?: "Current" | "Due Soon" | "Overdue";
}

export const ERP_NATIVE_TERMS: Record<string, string> = {
  SAP: "Company Code",
  Oracle: "Legal Entity",
  NetSuite: "Subsidiary",
  D365: "Legal Entity",
  Infor: "Enterprise Unit",
  Odoo: "Company",
};

export const ENTITY_TYPE_COLORS: Record<EntityType, { bg: string; text: string }> = {
  "Company Code": { bg: "#E8F0FE", text: "#1967D2" },
  "Controlling Area": { bg: "#E8E0F0", text: "#4F46E5" },
  "Legal Entity": { bg: "#F3E8FF", text: "#7C3AED" },
  "Business Unit": { bg: "#E0F2F1", text: "#0D9488" },
  "Subsidiary": { bg: "#DCFCE7", text: "#16A34A" },
  "Branch": { bg: "#F3F4F6", text: "#6B7280" },
};

export const ENTITY_STATUS_COLORS: Record<EntityStatus, { bg: string; text: string }> = {
  Active: { bg: "#DCFCE7", text: "#16A34A" },
  Inactive: { bg: "#F3F4F6", text: "#6B7280" },
  Blocked: { bg: "#FEE2E2", text: "#DC2626" },
};

export const mockEntities: Entity[] = [
  {
    id: "CA01",
    entityCode: "CA01",
    entityName: "Acme Canada Ltd",
    legalName: "Acme Corporation Canada Ltd.",
    tradingName: "Acme Canada",
    erpSystemId: "SAP",
    country: "Canada",
    countryCode: "CA",
    currency: "CAD",
    entityType: "Legal Entity",
    entityStatus: "Active",
    parentEntityCode: "US01",
    subsidiaryCount: 0,
    registrationNumber: "123456789 BC Ltd",
    incorporationDate: "2008-03-15",
    industry: "Technology",
    address: { houseNumber: "1000", street: "Innovation Drive", district: "North Vancouver", city: "Vancouver", postalCode: "V7J 1C6", regionCode: "BC", country: "Canada" },
    taxId: "123456789RT",
    taxIdType: "GST/HST",
    vatRegistrationNumber: null,
    viesVerified: "N/A",
    vatRegistrations: [{ country: "CA", vatNumber: "123456789RT", source: "erp", status: "Active" }],
    chartOfAccounts: "CA01 — Canadian Chart of Accounts",
    fiscalYearVariant: "K4 — Calendar Year (Jan–Dec)",
    currentPostingPeriod: "Period 3 / 2026 (Mar 2026)",
    controllingArea: "COGM — Group Controlling",
    localCurrency: "CAD",
    groupCurrency: "USD",
    houseBank: "RBC Royal Bank",
    paymentMethods: ["ACH", "WIRE"],
    defaultPaymentTerms: "NET30 — Net 30 Days",
    reconciliationAccount: "210000",
    paymentBlockIndicator: null,
    invoicesYtd: 312,
    spendYtd: 1200000,
    openPOs: 22,
    openPOValue: 480000,
    lastSyncedAt: "2026-03-10T05:12:00Z",
    logo: null,
    internalNotes: [],
    apContacts: [],
    activity: [
      { timestamp: "2026-03-10T09:12:00Z", type: "sync", title: "ERP Sync completed", detail: "No field changes detected from SAP", color: "grey" },
    ],
    erpDeepLink: "https://sap.acme.com/sap/bc/gui/sap/its/webgui?~transaction=FB03&BUKRS=CA01",
    taxIdVerified: "Verified",
    sanctionsScreening: "Clear",
    annualFilingStatus: "Current",
  },
  {
    id: "DE01",
    entityCode: "DE01",
    entityName: "Acme GmbH Germany",
    legalName: "Acme GmbH",
    tradingName: null,
    erpSystemId: "SAP",
    country: "Germany",
    countryCode: "DE",
    currency: "EUR",
    entityType: "Legal Entity",
    entityStatus: "Active",
    parentEntityCode: null,
    subsidiaryCount: 2,
    registrationNumber: "HRB 12345 München",
    incorporationDate: "1995-07-22",
    industry: "Technology",
    address: { houseNumber: "Musterstraße 45", street: "", district: "Schwabing", city: "Munich", postalCode: "80333", regionCode: "BY", country: "Germany" },
    taxId: "DE987654321",
    taxIdType: "Steuernummer",
    vatRegistrationNumber: "DE987654321",
    viesVerified: "Verified",
    vatRegistrations: [
      { country: "DE", vatNumber: "DE987654321", source: "erp", status: "Active" },
      { country: "GB", vatNumber: "GB123456789", source: "erp", status: "Active" },
      { country: "FR", vatNumber: "FR12345678901", source: "alevate", status: "Active" },
    ],
    chartOfAccounts: "INT — International Chart of Accounts",
    fiscalYearVariant: "K4 — Calendar Year (Jan–Dec)",
    currentPostingPeriod: "Period 3 / 2026 (Mar 2026)",
    controllingArea: "COGM — Group Controlling",
    localCurrency: "EUR",
    groupCurrency: "USD",
    houseBank: "Deutsche Bank Frankfurt",
    paymentMethods: ["SEPA", "WIRE"],
    defaultPaymentTerms: "NET30 — Net 30 Days",
    reconciliationAccount: "310000",
    paymentBlockIndicator: null,
    invoicesYtd: 489,
    spendYtd: 2100000,
    openPOs: 34,
    openPOValue: 820000,
    lastSyncedAt: "2026-03-10T05:12:00Z",
    logo: null,
    internalNotes: [
      { text: "Entity migrating from SAP ECC to S/4HANA Public Cloud — sync method will change in Q3.", author: "Mohanraja Sivakumar", createdAt: "2026-03-05T10:30:00Z" },
    ],
    apContacts: [
      { name: "Sarah Johnson", role: "AP Manager", email: "sarah.johnson@acme.com", phone: "+49 89 1234567" },
    ],
    activity: [
      { timestamp: "2026-03-10T09:12:00Z", type: "sync", title: "ERP Sync completed", detail: "3 fields updated from SAP: fiscalYearVariant, chartOfAccounts, currentPostingPeriod", color: "grey" },
      { timestamp: "2026-03-08T14:22:00Z", type: "tax_reveal", title: "Tax ID revealed", detail: "Field: vatRegistrationNumber (DE01)", user: "Mohanraja Sivakumar", color: "amber" },
      { timestamp: "2026-03-05T10:30:00Z", type: "note", title: "Internal note added", detail: "Entity migrating from SAP ECC to S/4HANA Public Cloud — sync method will change in Q3.", user: "Mohanraja Sivakumar", color: "grey" },
      { timestamp: "2026-03-01T08:00:00Z", type: "sync", title: "ERP Sync completed", detail: "No field changes detected from SAP", color: "grey" },
      { timestamp: "2026-02-20T11:15:00Z", type: "edit", title: "AP Contact added", detail: "Sarah Johnson added as AP Manager", user: "Admin", color: "green" },
      { timestamp: "2026-02-15T09:00:00Z", type: "system", title: "Compliance check completed", detail: "Tax ID verification: Verified. Sanctions screening: Clear.", color: "grey" },
    ],
    erpDeepLink: "https://sap.acme.com/sap/bc/gui/sap/its/webgui?~transaction=FB03&BUKRS=DE01",
    taxIdVerified: "Verified",
    sanctionsScreening: "Clear",
    annualFilingStatus: "Current",
  },
  {
    id: "SG01",
    entityCode: "SG01",
    entityName: "Acme Singapore Pte Ltd",
    legalName: "Acme Singapore Pte. Ltd.",
    tradingName: null,
    erpSystemId: "NetSuite",
    country: "Singapore",
    countryCode: "SG",
    currency: "SGD",
    entityType: "Subsidiary",
    entityStatus: "Active",
    parentEntityCode: "US01",
    subsidiaryCount: 0,
    registrationNumber: "201234567K",
    incorporationDate: "2012-06-01",
    industry: "Technology",
    address: { houseNumber: "1 Raffles Place", street: "#20-01 One Raffles Place", district: "Downtown Core", city: "Singapore", postalCode: "048616", regionCode: null, country: "Singapore" },
    taxId: "201234567K",
    taxIdType: "UEN",
    vatRegistrationNumber: "M90370395P",
    viesVerified: "N/A",
    vatRegistrations: [{ country: "SG", vatNumber: "M90370395P", source: "erp", status: "Active" }],
    chartOfAccounts: "APAC — APAC Standard Chart",
    fiscalYearVariant: "K4 — Calendar Year (Jan–Dec)",
    currentPostingPeriod: "Period 3 / 2026 (Mar 2026)",
    controllingArea: "APAC — APAC Controlling",
    localCurrency: "SGD",
    groupCurrency: "USD",
    houseBank: "DBS Bank Singapore",
    paymentMethods: ["WIRE", "GIRO"],
    defaultPaymentTerms: "NET45",
    reconciliationAccount: "210000",
    paymentBlockIndicator: null,
    invoicesYtd: 198,
    spendYtd: 650000,
    openPOs: 18,
    openPOValue: 290000,
    lastSyncedAt: "2026-03-10T05:12:00Z",
    logo: null,
    internalNotes: [],
    apContacts: [],
    activity: [
      { timestamp: "2026-03-10T09:12:00Z", type: "sync", title: "ERP Sync completed", detail: "No field changes detected from NetSuite", color: "grey" },
    ],
    erpDeepLink: null,
    taxIdVerified: "Verified",
    sanctionsScreening: "Clear",
    annualFilingStatus: "Current",
  },
  {
    id: "UK01-Oracle",
    entityCode: "UK01",
    entityName: "Acme Corp UK Ltd",
    legalName: "Acme Corporation UK Limited",
    tradingName: null,
    erpSystemId: "Oracle",
    country: "United Kingdom",
    countryCode: "GB",
    currency: "GBP",
    entityType: "Legal Entity",
    entityStatus: "Active",
    parentEntityCode: null,
    subsidiaryCount: 0,
    registrationNumber: "12345678",
    incorporationDate: "2001-09-14",
    industry: "Technology",
    taxId: "GB123456789",
    taxIdType: "UTR",
    vatRegistrationNumber: "GB123456789",
    viesVerified: "N/A",
    vatRegistrations: [{ country: "GB", vatNumber: "GB123456789", source: "erp", status: "Active" }],
    address: { houseNumber: "123", street: "Finsbury Pavement", district: "City of London", city: "London", postalCode: "EC2A 1NT", regionCode: "ENG", country: "United Kingdom" },
    chartOfAccounts: "UK-COA — UK Standard Chart",
    fiscalYearVariant: "V3 — UK Fiscal Year (Apr–Mar)",
    currentPostingPeriod: "Period 12 / 2026 (Mar 2026)",
    controllingArea: "EMEA — EMEA Controlling",
    localCurrency: "GBP",
    groupCurrency: "USD",
    houseBank: "Barclays London",
    paymentMethods: ["BACS", "CHAPS", "WIRE"],
    defaultPaymentTerms: "NET30",
    reconciliationAccount: "210000",
    paymentBlockIndicator: null,
    invoicesYtd: 276,
    spendYtd: 980000,
    openPOs: 31,
    openPOValue: 410000,
    lastSyncedAt: "2026-03-10T05:12:00Z",
    logo: null,
    internalNotes: [],
    apContacts: [],
    activity: [
      { timestamp: "2026-03-10T09:12:00Z", type: "sync", title: "ERP Sync completed", detail: "No field changes detected from Oracle", color: "grey" },
    ],
    erpDeepLink: null,
    taxIdVerified: "Verified",
    sanctionsScreening: "Clear",
    annualFilingStatus: "Current",
  },
  {
    id: "UK01-SAP",
    entityCode: "UK01",
    entityName: "Acme Corp UK Ltd",
    legalName: "Acme Corporation UK Limited",
    tradingName: null,
    erpSystemId: "SAP",
    country: "United Kingdom",
    countryCode: "GB",
    currency: "GBP",
    entityType: "Company Code",
    entityStatus: "Active",
    parentEntityCode: "UK01-Oracle",
    subsidiaryCount: 0,
    registrationNumber: "12345678",
    incorporationDate: "2001-09-14",
    industry: "Technology",
    taxId: "GB123456789",
    taxIdType: "UTR",
    vatRegistrationNumber: "GB123456789",
    viesVerified: "N/A",
    vatRegistrations: [{ country: "GB", vatNumber: "GB123456789", source: "erp", status: "Active" }],
    address: { houseNumber: "123", street: "Finsbury Pavement", district: "City of London", city: "London", postalCode: "EC2A 1NT", regionCode: "ENG", country: "United Kingdom" },
    chartOfAccounts: "INT — International Chart of Accounts",
    fiscalYearVariant: "K4 — Calendar Year (Jan–Dec)",
    currentPostingPeriod: "Period 3 / 2026 (Mar 2026)",
    controllingArea: "EMEA — EMEA Controlling",
    localCurrency: "GBP",
    groupCurrency: "USD",
    houseBank: "Barclays London",
    paymentMethods: ["BACS", "CHAPS", "WIRE"],
    defaultPaymentTerms: "NET30",
    reconciliationAccount: "210000",
    paymentBlockIndicator: null,
    invoicesYtd: 156,
    spendYtd: 540000,
    openPOs: 19,
    openPOValue: 230000,
    lastSyncedAt: "2026-03-10T05:12:00Z",
    logo: null,
    internalNotes: [],
    apContacts: [],
    activity: [
      { timestamp: "2026-03-10T09:12:00Z", type: "sync", title: "ERP Sync completed", detail: "No field changes detected from SAP", color: "grey" },
    ],
    erpDeepLink: "https://sap.acme.com/sap/bc/gui/sap/its/webgui?~transaction=FB03&BUKRS=UK01",
    taxIdVerified: "Verified",
    sanctionsScreening: "Clear",
    annualFilingStatus: "Due Soon",
  },
  {
    id: "US01",
    entityCode: "US01",
    entityName: "Acme Corp US HQ",
    legalName: "Acme Corporation Inc.",
    tradingName: "Acme Corp",
    erpSystemId: "SAP",
    country: "United States",
    countryCode: "US",
    currency: "USD",
    entityType: "Company Code",
    entityStatus: "Active",
    parentEntityCode: null,
    subsidiaryCount: 4,
    registrationNumber: "45-3456789",
    incorporationDate: "1988-01-10",
    industry: "Technology",
    address: { houseNumber: "500", street: "Oracle Parkway", district: null, city: "Redwood City", postalCode: "94065", regionCode: "CA", country: "United States" },
    taxId: "12-3456789",
    taxIdType: "EIN",
    vatRegistrationNumber: null,
    viesVerified: "N/A",
    vatRegistrations: [],
    chartOfAccounts: "CAUS — US Chart of Accounts",
    fiscalYearVariant: "K4 — Calendar Year (Jan–Dec)",
    currentPostingPeriod: "Period 3 / 2026 (Mar 2026)",
    controllingArea: "AMER — Americas Controlling",
    localCurrency: "USD",
    groupCurrency: "USD",
    houseBank: "Bank of America",
    paymentMethods: ["ACH", "WIRE", "CHECK"],
    defaultPaymentTerms: "NET30",
    reconciliationAccount: "210000",
    paymentBlockIndicator: null,
    invoicesYtd: 687,
    spendYtd: 3800000,
    openPOs: 72,
    openPOValue: 1600000,
    lastSyncedAt: "2026-03-10T05:12:00Z",
    logo: null,
    internalNotes: [],
    apContacts: [
      { name: "James Wilson", role: "Finance Director", email: "james.wilson@acme.com", phone: "+1 (650) 555-0100" },
    ],
    activity: [
      { timestamp: "2026-03-10T09:12:00Z", type: "sync", title: "ERP Sync completed", detail: "No field changes detected from SAP", color: "grey" },
      { timestamp: "2026-03-07T16:00:00Z", type: "tax_reveal", title: "Tax ID revealed", detail: "Field: taxId (US01)", user: "James Wilson", color: "amber" },
      { timestamp: "2026-03-01T08:00:00Z", type: "system", title: "Compliance check completed", detail: "Tax ID verification: Verified. Sanctions screening: Clear.", color: "grey" },
    ],
    erpDeepLink: "https://sap.acme.com/sap/bc/gui/sap/its/webgui?~transaction=FB03&BUKRS=US01",
    taxIdVerified: "Verified",
    sanctionsScreening: "Clear",
    annualFilingStatus: "Current",
  },
  {
    id: "US02",
    entityCode: "US02",
    entityName: "Acme Corp US West",
    legalName: "Acme Corporation West LLC",
    tradingName: null,
    erpSystemId: "SAP",
    country: "United States",
    countryCode: "US",
    currency: "USD",
    entityType: "Company Code",
    entityStatus: "Active",
    parentEntityCode: "US01",
    subsidiaryCount: 0,
    registrationNumber: "45-3456790",
    incorporationDate: "2005-06-15",
    industry: "Technology",
    address: { houseNumber: "350", street: "Market Street", district: "SoMa", city: "San Francisco", postalCode: "94105", regionCode: "CA", country: "United States" },
    taxId: "12-3456790",
    taxIdType: "EIN",
    vatRegistrationNumber: null,
    viesVerified: "N/A",
    vatRegistrations: [],
    chartOfAccounts: "CAUS — US Chart of Accounts",
    fiscalYearVariant: "K4 — Calendar Year (Jan–Dec)",
    currentPostingPeriod: "Period 3 / 2026 (Mar 2026)",
    controllingArea: "AMER — Americas Controlling",
    localCurrency: "USD",
    groupCurrency: "USD",
    houseBank: "JPMorgan Chase",
    paymentMethods: ["ACH", "WIRE"],
    defaultPaymentTerms: "NET30",
    reconciliationAccount: "210000",
    paymentBlockIndicator: null,
    invoicesYtd: 324,
    spendYtd: 1100000,
    openPOs: 28,
    openPOValue: 620000,
    lastSyncedAt: "2026-03-10T05:12:00Z",
    logo: null,
    internalNotes: [],
    apContacts: [],
    activity: [
      { timestamp: "2026-03-10T09:12:00Z", type: "sync", title: "ERP Sync completed", detail: "No field changes detected from SAP", color: "grey" },
    ],
    erpDeepLink: "https://sap.acme.com/sap/bc/gui/sap/its/webgui?~transaction=FB03&BUKRS=US02",
    taxIdVerified: "Verified",
    sanctionsScreening: "Clear",
    annualFilingStatus: "Current",
  },
];

export const masterDataSummaryKPIs = {
  totalRecords: entitySummaries.reduce((sum, e) => sum + e.recordCount, 0),
  entityCoverage: Math.round((entitySummaries.filter(e => e.recordCount > 0).length / entitySummaries.length) * 100),
  activeEntityCount: entitySummaries.filter(e => e.recordCount > 0).length,
  staleDataCount: entitySummaries.filter(e => e.lastSyncMinutesAgo > 360).length,
  syncedThisWeek: 847,
};

export function formatCurrencyValue(value: number): string {
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
  return `$${value.toLocaleString()}`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString();
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}
