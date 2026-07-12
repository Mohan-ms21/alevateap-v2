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
  ArrowRightLeft,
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
  { id: "payment-methods", title: "Payment Methods", slug: "payment-methods", description: "Available payment methods for supplier payments", icon: CreditCard, recordCount: 12, lastSyncTime: "Today, 07:30 AM", lastSyncMinutesAgo: 150, status: "active", syncAdded: 0, syncUpdated: 0, syncRemoved: 0 },
  { id: "payment-terms", title: "Payment Terms", slug: "payment-terms", description: "Payment term configurations and discount conditions", icon: Clock, recordCount: 24, lastSyncTime: "Today, 07:30 AM", lastSyncMinutesAgo: 150, status: "active", syncAdded: 0, syncUpdated: 0, syncRemoved: 0 },
  { id: "entities", title: "Entities", slug: "entities", description: "Company codes, legal entities, and subsidiaries across your ERP systems", icon: Building, recordCount: 7, lastSyncTime: "Today, 09:12 AM", lastSyncMinutesAgo: 45, status: "active", syncAdded: 0, syncUpdated: 0, syncRemoved: 0 },
  { id: "uom-conversions", title: "UOM Conversions", slug: "uom-conversions", description: "Unit of measure conversion rules for 3-way matching", icon: ArrowRightLeft, recordCount: 12, lastSyncTime: "Today, 08:45 AM", lastSyncMinutesAgo: 75, status: "active", syncAdded: 0, syncUpdated: 1, syncRemoved: 0 },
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

export type EntityType = "Legal Entity" | "Business Unit" | "Subsidiary" | "Branch";
export type EntityStatus = "Active" | "Inactive" | "Blocked" | "Archived";

export interface EntityAddress {
  street: string;
  district: string | null;
  city: string;
  postalCode: string;
  region: string | null;
  country: string;
  countryFlag: string;
}

export interface AdditionalVATRegistration {
  country: string;
  countryCode: string;
  countryFlag: string;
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
  date: string;
  type: "sync" | "tax_reveal" | "note" | "contact";
  title: string;
  detail: string;
}

export interface OutgoingPaymentAccount {
  id: string;
  accountName: string;
  bankName: string;
  currency: string;
  maskedAccountNumber: string;
  supportedPaymentMethods: string[];
  isDefault: boolean;
  status: "Active" | "Inactive";
  source: "ERP" | "Manual";
  lastSynced: string;
}

export interface Entity {
  id: string;
  entityCode: string;
  entityName: string;
  legalName: string;
  tradingName: string | null;
  erpSystemId: "SAP" | "Oracle" | "NetSuite" | "D365" | "Business Central";
  country: string;
  countryCode: string;
  countryFlag: string;
  currency: string;
  groupCurrency: string;
  entityType: EntityType;
  status: EntityStatus;
  parentEntityCode: string | null;
  parentEntityName: string | null;
  childEntities: string[];
  groupName?: string;
  companyRegistrationNumber: string;
  industry: string;
  address: EntityAddress;
  taxIdType: string;
  taxId: string;
  vatRegistrationNumber: string | null;
  additionalVatRegistrations: AdditionalVATRegistration[];
  defaultPaymentTerms: string;
  supportedPaymentTerms: string[];
  supportedPaymentMethods: string[];
  defaultOutgoingPaymentAccount: string;
  outgoingPaymentAccounts: OutgoingPaymentAccount[];
  invoicesYtd: number;
  spendYtd: number;
  openPOs: number;
  openPOValue: number;
  lastSynced: string;
  logo: string | null;
  internalNotes: InternalNote[];
  apContacts: APContact[];
  activity: ActivityEvent[];
}

export const ENTITY_TYPE_COLORS: Record<EntityType, { bg: string; text: string }> = {
  "Legal Entity": { bg: "#F5F3FF", text: "#7C3AED" },
  "Business Unit": { bg: "#F0FDFA", text: "#0D9488" },
  "Subsidiary": { bg: "#F0FDF4", text: "#16A34A" },
  "Branch": { bg: "#F9FAFB", text: "#6B7280" },
};

export const ENTITY_STATUS_COLORS: Record<EntityStatus, { bg: string; text: string }> = {
  Active: { bg: "#DCFCE7", text: "#16A34A" },
  Inactive: { bg: "#F3F4F6", text: "#6B7280" },
  Blocked: { bg: "#FEE2E2", text: "#DC2626" },
  Archived: { bg: "#F5F0EB", text: "#92715A" },
};

export const ERP_BADGE_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  SAP: { bg: "#0070F3", text: "#FFFFFF", label: "SAP" },
  Oracle: { bg: "#C74634", text: "#FFFFFF", label: "Oracle" },
  NetSuite: { bg: "#009EDB", text: "#FFFFFF", label: "NetSuite" },
  D365: { bg: "#107C10", text: "#FFFFFF", label: "Microsoft D365" },
  "Business Central": { bg: "#2C7BE5", text: "#FFFFFF", label: "Business Central" },
};

export const mockEntities: Entity[] = [
  {
    id: "ca01-sap",
    entityCode: "CA01",
    entityName: "Acme Canada Ltd",
    legalName: "Acme Corporation Canada Ltd.",
    tradingName: "Acme Canada",
    erpSystemId: "SAP",
    country: "Canada",
    countryCode: "CA",
    countryFlag: "\u{1F1E8}\u{1F1E6}",
    currency: "CAD",
    groupCurrency: "USD",
    entityType: "Legal Entity",
    status: "Active",
    parentEntityCode: "US01",
    parentEntityName: "Acme Corp US HQ",
    childEntities: [],
    groupName: "Acme Group",
    companyRegistrationNumber: "123456789 BC Ltd",
    industry: "Technology",
    address: { street: "1000 Innovation Drive", district: "North Vancouver", city: "Vancouver", postalCode: "V7J 1C6", region: "British Columbia", country: "Canada", countryFlag: "\u{1F1E8}\u{1F1E6}" },
    taxIdType: "GST/HST",
    taxId: "123456789RT",
    vatRegistrationNumber: "123456789RT",
    additionalVatRegistrations: [],
    defaultPaymentTerms: "NET30 \u2014 Net 30 Days",
    supportedPaymentTerms: ["NET15 \u2014 Net 15 Days", "NET30 \u2014 Net 30 Days", "2/10 NET30"],
    supportedPaymentMethods: ["EFT", "Wire", "Check"],
    defaultOutgoingPaymentAccount: "RBC CAD Operating Account",
    outgoingPaymentAccounts: [
      { id: "ca01-rbc-cad", accountName: "RBC CAD Operating Account", bankName: "RBC Royal Bank", currency: "CAD", maskedAccountNumber: "****1234", supportedPaymentMethods: ["EFT", "Wire", "Check"], isDefault: true, status: "Active", source: "ERP", lastSynced: "2026-03-10T05:12:00Z" },
      { id: "ca01-rbc-usd", accountName: "RBC USD Operating Account", bankName: "RBC Royal Bank", currency: "USD", maskedAccountNumber: "****9088", supportedPaymentMethods: ["Wire"], isDefault: false, status: "Active", source: "ERP", lastSynced: "2026-03-10T05:12:00Z" },
    ],
    invoicesYtd: 312,
    spendYtd: 1200000,
    openPOs: 22,
    openPOValue: 480000,
    lastSynced: "2026-03-10T05:12:00Z",
    logo: null,
    internalNotes: [],
    apContacts: [],
    activity: [
      { date: "2026-03-10T09:12:00Z", type: "sync", title: "ERP sync completed", detail: "2 fields updated: paymentTerms, status" },
    ],
  },
  {
    id: "de01-sap",
    entityCode: "DE01",
    entityName: "Acme GmbH Germany",
    legalName: "Acme GmbH",
    tradingName: null,
    erpSystemId: "SAP",
    country: "Germany",
    countryCode: "DE",
    countryFlag: "\u{1F1E9}\u{1F1EA}",
    currency: "EUR",
    groupCurrency: "USD",
    entityType: "Legal Entity",
    status: "Active",
    parentEntityCode: null,
    parentEntityName: null,
    childEntities: ["DE02", "DE03"],
    groupName: "Acme Group",
    companyRegistrationNumber: "HRB 12345 M\u00fcnchen",
    industry: "Technology",
    address: { street: "Musterstra\u00dfe 45", district: "Schwabing", city: "Munich", postalCode: "80333", region: "Bavaria", country: "Germany", countryFlag: "\u{1F1E9}\u{1F1EA}" },
    taxIdType: "Steuernummer",
    taxId: "123/456/78901",
    vatRegistrationNumber: "DE987654321",
    additionalVatRegistrations: [
      { country: "United Kingdom", countryCode: "GB", countryFlag: "\u{1F1EC}\u{1F1E7}", vatNumber: "GB123456789", source: "erp", status: "Active" },
      { country: "France", countryCode: "FR", countryFlag: "\u{1F1EB}\u{1F1F7}", vatNumber: "FR12345678901", source: "alevate", status: "Active" },
    ],
    defaultPaymentTerms: "NET30 \u2014 Net 30 Days",
    supportedPaymentTerms: ["NET30 \u2014 Net 30 Days", "NET45 \u2014 Net 45 Days"],
    supportedPaymentMethods: ["SEPA", "Wire"],
    defaultOutgoingPaymentAccount: "Deutsche Bank Frankfurt Operating Account",
    outgoingPaymentAccounts: [
      { id: "de01-db-eur", accountName: "Deutsche Bank Frankfurt Operating Account", bankName: "Deutsche Bank", currency: "EUR", maskedAccountNumber: "****2211", supportedPaymentMethods: ["SEPA", "Wire"], isDefault: true, status: "Active", source: "ERP", lastSynced: "2026-03-10T05:12:00Z" },
    ],
    invoicesYtd: 489,
    spendYtd: 2100000,
    openPOs: 34,
    openPOValue: 820000,
    lastSynced: "2026-03-10T05:12:00Z",
    logo: null,
    internalNotes: [
      { text: "Entity migrating to newer ERP version \u2014 sync method will change in Q3.", author: "Mohanraja Sivakumar", createdAt: "2026-03-05T10:30:00Z" },
    ],
    apContacts: [
      { name: "Sarah Johnson", role: "AP Manager", email: "sarah.johnson@acme.com", phone: "+49 89 1234567" },
    ],
    activity: [
      { date: "2026-03-10T09:12:00Z", type: "sync", title: "ERP sync completed", detail: "3 fields updated: outgoingPaymentAccount, paymentMethods, status" },
      { date: "2026-03-08T14:32:00Z", type: "tax_reveal", title: "Tax ID revealed", detail: "Field: vatRegistrationNumber \u00b7 Mohanraja Sivakumar" },
      { date: "2026-03-05T10:30:00Z", type: "note", title: "Internal note added", detail: "Mohanraja Sivakumar" },
    ],
  },
  {
    id: "sg01-netsuite",
    entityCode: "SG01",
    entityName: "Acme Singapore Pte Ltd",
    legalName: "Acme Singapore Pte. Ltd.",
    tradingName: null,
    erpSystemId: "NetSuite",
    country: "Singapore",
    countryCode: "SG",
    countryFlag: "\u{1F1F8}\u{1F1EC}",
    currency: "SGD",
    groupCurrency: "USD",
    entityType: "Subsidiary",
    status: "Active",
    parentEntityCode: "US01",
    parentEntityName: "Acme Corp US HQ",
    childEntities: [],
    companyRegistrationNumber: "201234567K",
    industry: "Technology",
    address: { street: "1 Raffles Place #20-01", district: "Downtown Core", city: "Singapore", postalCode: "048616", region: null, country: "Singapore", countryFlag: "\u{1F1F8}\u{1F1EC}" },
    taxIdType: "UEN",
    taxId: "201234567K",
    vatRegistrationNumber: "M90370395P",
    additionalVatRegistrations: [],
    defaultPaymentTerms: "NET45 \u2014 Net 45 Days",
    supportedPaymentTerms: ["NET30 \u2014 Net 30 Days", "NET45 \u2014 Net 45 Days"],
    supportedPaymentMethods: ["Wire", "GIRO"],
    defaultOutgoingPaymentAccount: "DBS Singapore Operating Account",
    outgoingPaymentAccounts: [
      { id: "sg01-dbs-sgd", accountName: "DBS Singapore Operating Account", bankName: "DBS Bank", currency: "SGD", maskedAccountNumber: "****3456", supportedPaymentMethods: ["Wire", "GIRO"], isDefault: true, status: "Active", source: "ERP", lastSynced: "2026-03-10T05:12:00Z" },
    ],
    invoicesYtd: 198,
    spendYtd: 650000,
    openPOs: 18,
    openPOValue: 290000,
    lastSynced: "2026-03-10T05:12:00Z",
    logo: null,
    internalNotes: [],
    apContacts: [],
    activity: [
      { date: "2026-03-10T09:12:00Z", type: "sync", title: "ERP sync completed", detail: "1 field updated: status" },
    ],
  },
  {
    id: "uk01-oracle",
    entityCode: "UK01",
    entityName: "Acme Corp UK Ltd",
    legalName: "Acme Corporation UK Limited",
    tradingName: null,
    erpSystemId: "Oracle",
    country: "United Kingdom",
    countryCode: "GB",
    countryFlag: "\u{1F1EC}\u{1F1E7}",
    currency: "GBP",
    groupCurrency: "USD",
    entityType: "Legal Entity",
    status: "Active",
    parentEntityCode: null,
    parentEntityName: null,
    childEntities: [],
    companyRegistrationNumber: "09876543",
    industry: "Technology",
    address: { street: "123 Finsbury Pavement", district: "City of London", city: "London", postalCode: "EC2A 1NT", region: "England", country: "United Kingdom", countryFlag: "\u{1F1EC}\u{1F1E7}" },
    taxIdType: "UTR",
    taxId: "1234567890",
    vatRegistrationNumber: "GB123456789",
    additionalVatRegistrations: [],
    defaultPaymentTerms: "NET30 \u2014 Net 30 Days",
    supportedPaymentTerms: ["NET30 \u2014 Net 30 Days", "NET45 \u2014 Net 45 Days"],
    supportedPaymentMethods: ["BACS", "CHAPS", "Wire"],
    defaultOutgoingPaymentAccount: "Barclays London Operating Account",
    outgoingPaymentAccounts: [
      { id: "uk01o-barclays-gbp", accountName: "Barclays London Operating Account", bankName: "Barclays", currency: "GBP", maskedAccountNumber: "****7766", supportedPaymentMethods: ["BACS", "CHAPS", "Wire"], isDefault: true, status: "Active", source: "ERP", lastSynced: "2026-03-10T05:12:00Z" },
    ],
    invoicesYtd: 276,
    spendYtd: 980000,
    openPOs: 31,
    openPOValue: 410000,
    lastSynced: "2026-03-10T05:12:00Z",
    logo: null,
    internalNotes: [],
    apContacts: [],
    activity: [],
  },
  {
    id: "uk01-sap",
    entityCode: "UK01",
    entityName: "Acme Corp UK Ltd",
    legalName: "Acme Corporation UK Limited",
    tradingName: null,
    erpSystemId: "SAP",
    country: "United Kingdom",
    countryCode: "GB",
    countryFlag: "\u{1F1EC}\u{1F1E7}",
    currency: "GBP",
    groupCurrency: "USD",
    entityType: "Business Unit",
    status: "Active",
    parentEntityCode: "uk01-oracle",
    parentEntityName: "Acme Corp UK Ltd (Oracle)",
    childEntities: [],
    companyRegistrationNumber: "09876543",
    industry: "Technology",
    address: { street: "123 Finsbury Pavement", district: "City of London", city: "London", postalCode: "EC2A 1NT", region: "England", country: "United Kingdom", countryFlag: "\u{1F1EC}\u{1F1E7}" },
    taxIdType: "UTR",
    taxId: "1234567890",
    vatRegistrationNumber: "GB123456789",
    additionalVatRegistrations: [],
    defaultPaymentTerms: "NET30 \u2014 Net 30 Days",
    supportedPaymentTerms: ["NET30 \u2014 Net 30 Days"],
    supportedPaymentMethods: ["BACS", "Wire"],
    defaultOutgoingPaymentAccount: "Barclays London Operating Account",
    outgoingPaymentAccounts: [
      { id: "uk01s-barclays-gbp", accountName: "Barclays London Operating Account", bankName: "Barclays", currency: "GBP", maskedAccountNumber: "****7766", supportedPaymentMethods: ["BACS", "Wire"], isDefault: true, status: "Active", source: "ERP", lastSynced: "2026-03-10T05:12:00Z" },
    ],
    invoicesYtd: 156,
    spendYtd: 540000,
    openPOs: 19,
    openPOValue: 230000,
    lastSynced: "2026-03-10T05:12:00Z",
    logo: null,
    internalNotes: [],
    apContacts: [],
    activity: [],
  },
  {
    id: "us01-sap",
    entityCode: "US01",
    entityName: "Acme Corp US HQ",
    legalName: "Acme Corporation Inc.",
    tradingName: "Acme Corp",
    erpSystemId: "SAP",
    country: "United States",
    countryCode: "US",
    countryFlag: "\u{1F1FA}\u{1F1F8}",
    currency: "USD",
    groupCurrency: "USD",
    entityType: "Legal Entity",
    status: "Active",
    parentEntityCode: null,
    parentEntityName: null,
    childEntities: ["CA01", "SG01", "US02", "UK01"],
    groupName: "Acme Group",
    companyRegistrationNumber: "45-3456789",
    industry: "Technology",
    address: { street: "500 Oracle Parkway", district: null, city: "Redwood City", postalCode: "94065", region: "California", country: "United States", countryFlag: "\u{1F1FA}\u{1F1F8}" },
    taxIdType: "EIN",
    taxId: "12-3456789",
    vatRegistrationNumber: null,
    additionalVatRegistrations: [],
    defaultPaymentTerms: "NET30 \u2014 Net 30 Days",
    supportedPaymentTerms: ["NET30 \u2014 Net 30 Days", "NET45 \u2014 Net 45 Days", "Immediate \u2014 Due on Receipt"],
    supportedPaymentMethods: ["ACH", "Wire", "Check"],
    defaultOutgoingPaymentAccount: "Bank of America USD Operating Account",
    outgoingPaymentAccounts: [
      { id: "us01-boa-usd", accountName: "Bank of America USD Operating Account", bankName: "Bank of America", currency: "USD", maskedAccountNumber: "****5678", supportedPaymentMethods: ["ACH", "Wire", "Check"], isDefault: true, status: "Active", source: "ERP", lastSynced: "2026-03-10T05:12:00Z" },
    ],
    invoicesYtd: 687,
    spendYtd: 3800000,
    openPOs: 72,
    openPOValue: 1600000,
    lastSynced: "2026-03-10T05:12:00Z",
    logo: null,
    internalNotes: [],
    apContacts: [
      { name: "James Wilson", role: "Finance Director", email: "james.wilson@acme.com", phone: "+1 (650) 555-0100" },
    ],
    activity: [
      { date: "2026-03-10T09:12:00Z", type: "sync", title: "ERP sync completed", detail: "1 field updated: status" },
    ],
  },
  {
    id: "us02-sap",
    entityCode: "US02",
    entityName: "Acme Corp US West",
    legalName: "Acme Corporation West LLC",
    tradingName: null,
    erpSystemId: "SAP",
    country: "United States",
    countryCode: "US",
    countryFlag: "\u{1F1FA}\u{1F1F8}",
    currency: "USD",
    groupCurrency: "USD",
    entityType: "Business Unit",
    status: "Active",
    parentEntityCode: "US01",
    parentEntityName: "Acme Corp US HQ",
    childEntities: [],
    companyRegistrationNumber: "LLC-456789",
    industry: "Technology",
    address: { street: "350 Market Street", district: "SoMa", city: "San Francisco", postalCode: "94105", region: "California", country: "United States", countryFlag: "\u{1F1FA}\u{1F1F8}" },
    taxIdType: "EIN",
    taxId: "12-3456790",
    vatRegistrationNumber: null,
    additionalVatRegistrations: [],
    defaultPaymentTerms: "NET30 \u2014 Net 30 Days",
    supportedPaymentTerms: ["NET30 \u2014 Net 30 Days", "NET45 \u2014 Net 45 Days"],
    supportedPaymentMethods: ["ACH", "Wire"],
    defaultOutgoingPaymentAccount: "JPMorgan Chase Operating Account",
    outgoingPaymentAccounts: [
      { id: "us02-jpm-usd", accountName: "JPMorgan Chase Operating Account", bankName: "JPMorgan Chase", currency: "USD", maskedAccountNumber: "****4321", supportedPaymentMethods: ["ACH", "Wire"], isDefault: true, status: "Active", source: "ERP", lastSynced: "2026-03-10T05:12:00Z" },
    ],
    invoicesYtd: 324,
    spendYtd: 1100000,
    openPOs: 28,
    openPOValue: 620000,
    lastSynced: "2026-03-10T05:12:00Z",
    logo: null,
    internalNotes: [],
    apContacts: [],
    activity: [],
  },
  {
    id: "fr01-sap",
    entityCode: "FR01",
    entityName: "Acme France SAS",
    legalName: "Acme Corporation France SAS",
    tradingName: null,
    erpSystemId: "SAP",
    country: "France",
    countryCode: "FR",
    countryFlag: "\u{1F1EB}\u{1F1F7}",
    currency: "EUR",
    groupCurrency: "USD",
    entityType: "Legal Entity",
    status: "Archived",
    parentEntityCode: "DE01",
    parentEntityName: "Acme GmbH Germany",
    childEntities: [],
    groupName: "Acme Group",
    companyRegistrationNumber: "RCS Paris B 501 234 567",
    industry: "Technology",
    address: { street: "12 Rue de la Paix", district: "2nd arrondissement", city: "Paris", postalCode: "75002", region: "\u00cele-de-France", country: "France", countryFlag: "\u{1F1EB}\u{1F1F7}" },
    taxIdType: "SIREN",
    taxId: "501234567",
    vatRegistrationNumber: "FR12501234567",
    additionalVatRegistrations: [],
    defaultPaymentTerms: "NET30 \u2014 Net 30 Days",
    supportedPaymentTerms: ["NET30 \u2014 Net 30 Days"],
    supportedPaymentMethods: ["SEPA", "Wire"],
    defaultOutgoingPaymentAccount: "BNP Paribas EUR Account",
    outgoingPaymentAccounts: [
      { id: "fr01-bnp-eur", accountName: "BNP Paribas EUR Account", bankName: "BNP Paribas", currency: "EUR", maskedAccountNumber: "****8821", supportedPaymentMethods: ["SEPA", "Wire"], isDefault: true, status: "Inactive", source: "ERP", lastSynced: "2024-12-31T23:59:00Z" },
    ],
    invoicesYtd: 0,
    spendYtd: 0,
    openPOs: 0,
    openPOValue: 0,
    lastSynced: "2024-12-31T23:59:00Z",
    logo: null,
    internalNotes: [
      { text: "Entity archived following EMEA restructure in Q4 2024. Operations merged into DE01. Retained in ERP for historical audit.", author: "Mohanraja Sivakumar", createdAt: "2025-01-08T09:00:00Z" },
    ],
    apContacts: [],
    activity: [
      { date: "2025-01-08T09:00:00Z", type: "note", title: "Entity archived", detail: "Mohanraja Sivakumar" },
      { date: "2024-12-31T23:59:00Z", type: "sync", title: "Final ERP sync before archival", detail: "Status updated to Archived" },
    ],
  },
  {
    id: "br01-oracle",
    entityCode: "BR01",
    entityName: "Acme Brasil SA",
    legalName: "Acme Corporation Brasil S.A.",
    tradingName: "Acme Brasil",
    erpSystemId: "Oracle",
    country: "Brazil",
    countryCode: "BR",
    countryFlag: "\u{1F1E7}\u{1F1F7}",
    currency: "BRL",
    groupCurrency: "USD",
    entityType: "Subsidiary",
    status: "Archived",
    parentEntityCode: "US01",
    parentEntityName: "Acme Corp US HQ",
    childEntities: [],
    groupName: "Acme Group",
    companyRegistrationNumber: "12.345.678/0001-90",
    industry: "Technology",
    address: { street: "Av. Paulista 1374", district: "Bela Vista", city: "S\u00e3o Paulo", postalCode: "01310-100", region: "S\u00e3o Paulo", country: "Brazil", countryFlag: "\u{1F1E7}\u{1F1F7}" },
    taxIdType: "CNPJ",
    taxId: "12.345.678/0001-90",
    vatRegistrationNumber: null,
    additionalVatRegistrations: [],
    defaultPaymentTerms: "NET45 \u2014 Net 45 Days",
    supportedPaymentTerms: ["NET45 \u2014 Net 45 Days"],
    supportedPaymentMethods: ["TED", "PIX"],
    defaultOutgoingPaymentAccount: "Banco Bradesco BRL Account",
    outgoingPaymentAccounts: [
      { id: "br01-bradesco-brl", accountName: "Banco Bradesco BRL Account", bankName: "Banco Bradesco", currency: "BRL", maskedAccountNumber: "****3312", supportedPaymentMethods: ["TED", "PIX"], isDefault: true, status: "Inactive", source: "ERP", lastSynced: "2025-06-30T23:59:00Z" },
    ],
    invoicesYtd: 0,
    spendYtd: 0,
    openPOs: 0,
    openPOValue: 0,
    lastSynced: "2025-06-30T23:59:00Z",
    logo: null,
    internalNotes: [
      { text: "Subsidiary wound down in H1 2025 due to market exit. All open POs settled. Entity retained for tax compliance until 2028.", author: "Mohanraja Sivakumar", createdAt: "2025-07-02T11:00:00Z" },
    ],
    apContacts: [],
    activity: [
      { date: "2025-07-02T11:00:00Z", type: "note", title: "Entity archived — market exit", detail: "Mohanraja Sivakumar" },
      { date: "2025-06-30T23:59:00Z", type: "sync", title: "Final ERP sync", detail: "Oracle Fusion sync completed" },
    ],
  },
  {
    id: "jp01-sap",
    entityCode: "JP01",
    entityName: "Acme Japan KK",
    legalName: "Acme Corporation Japan KK",
    tradingName: null,
    erpSystemId: "SAP",
    country: "Japan",
    countryCode: "JP",
    countryFlag: "\u{1F1EF}\u{1F1F5}",
    currency: "JPY",
    groupCurrency: "USD",
    entityType: "Legal Entity",
    status: "Archived",
    parentEntityCode: "SG01",
    parentEntityName: "Acme Singapore Pte Ltd",
    childEntities: [],
    groupName: "Acme Group",
    companyRegistrationNumber: "0100-01-234567",
    industry: "Technology",
    address: { street: "2-1-1 Marunouchi", district: "Chiyoda", city: "Tokyo", postalCode: "100-0005", region: "Tokyo", country: "Japan", countryFlag: "\u{1F1EF}\u{1F1F5}" },
    taxIdType: "Corporate Number",
    taxId: "1234567890123",
    vatRegistrationNumber: "T1234567890123",
    additionalVatRegistrations: [],
    defaultPaymentTerms: "NET30 \u2014 Net 30 Days",
    supportedPaymentTerms: ["NET30 \u2014 Net 30 Days"],
    supportedPaymentMethods: ["Wire", "Furikomi"],
    defaultOutgoingPaymentAccount: "MUFG Tokyo JPY Account",
    outgoingPaymentAccounts: [
      { id: "jp01-mufg-jpy", accountName: "MUFG Tokyo JPY Account", bankName: "MUFG Bank", currency: "JPY", maskedAccountNumber: "****9901", supportedPaymentMethods: ["Wire", "Furikomi"], isDefault: true, status: "Inactive", source: "ERP", lastSynced: "2025-03-31T23:59:00Z" },
    ],
    invoicesYtd: 0,
    spendYtd: 0,
    openPOs: 0,
    openPOValue: 0,
    lastSynced: "2025-03-31T23:59:00Z",
    logo: null,
    internalNotes: [
      { text: "Japan KK dissolved end of FY2025. APAC operations consolidated under SG01. Japanese tax authority notified.", author: "Mohanraja Sivakumar", createdAt: "2025-04-03T08:30:00Z" },
    ],
    apContacts: [],
    activity: [
      { date: "2025-04-03T08:30:00Z", type: "note", title: "Entity dissolved and archived", detail: "Mohanraja Sivakumar" },
      { date: "2025-03-31T23:59:00Z", type: "sync", title: "Final ERP sync", detail: "SAP S/4HANA sync completed" },
    ],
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

export type UOMCategory = "Quantity" | "Weight" | "Length" | "Volume" | "Area" | "Time";

export interface UOMConversionRule {
  id: string;
  fromUOM: string;
  fromUOMDescription: string;
  toUOM: string;
  toUOMDescription: string;
  conversionFactor: number;
  conversionDirection: "multiply";
  uomCategory: UOMCategory;
  erpSystemId: "SAP" | "Oracle" | "NetSuite" | "D365" | "Infor" | "Odoo" | "Alevate";
  entityAssignments: { entityCode: string; entityName: string }[];
  uomStatus: "Active" | "Inactive";
  usageYtd: number;
  matchingAppliedYtd: number;
  lastUsed?: string;
  lastSyncedAt: string;
  notes?: string;
  activity: { date: string; action: string; user: string; details: string }[];
}

export const uomConversionsData: UOMConversionRule[] = [
  {
    id: "UOM-001",
    fromUOM: "EA", fromUOMDescription: "Each",
    toUOM: "EACH", toUOMDescription: "Each (alternate)",
    conversionFactor: 1.0, conversionDirection: "multiply",
    uomCategory: "Quantity",
    erpSystemId: "SAP", lastSyncedAt: "2026-03-10T08:45:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ" },
      { entityCode: "UK01", entityName: "Acme Corp UK Ltd" },
    ],
    uomStatus: "Active", usageYtd: 284, matchingAppliedYtd: 58, lastUsed: "2026-04-27",
    notes: "Handles supplier invoices using EACH vs. EA in ERP. No numeric conversion required.",
    activity: [
      { date: "2026-03-10T08:45:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
      { date: "2026-01-15T10:00:00Z", action: "Created", user: "J. Rivera", details: "Added for Tech Solutions invoices" },
    ],
  },
  {
    id: "UOM-002",
    fromUOM: "KG", fromUOMDescription: "Kilogram",
    toUOM: "LB", toUOMDescription: "Pound",
    conversionFactor: 2.20462, conversionDirection: "multiply",
    uomCategory: "Weight",
    erpSystemId: "SAP", lastSyncedAt: "2026-03-10T08:45:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ" },
      { entityCode: "US02", entityName: "Acme Corp US West" },
      { entityCode: "CA01", entityName: "Acme Canada Ltd" },
    ],
    uomStatus: "Active", usageYtd: 412, matchingAppliedYtd: 94, lastUsed: "2026-04-25",
    notes: "Used when suppliers invoice in KG but ERP purchase orders are denominated in LB.",
    activity: [
      { date: "2026-03-10T08:45:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
      { date: "2025-07-01T09:00:00Z", action: "Updated", user: "A. Torres", details: "Factor corrected from 2.205 to 2.20462" },
    ],
  },
  {
    id: "UOM-003",
    fromUOM: "LB", fromUOMDescription: "Pound",
    toUOM: "KG", toUOMDescription: "Kilogram",
    conversionFactor: 0.453592, conversionDirection: "multiply",
    uomCategory: "Weight",
    erpSystemId: "Oracle", lastSyncedAt: "2026-03-10T08:45:00Z",
    entityAssignments: [
      { entityCode: "UK01", entityName: "Acme Corp UK Ltd" },
      { entityCode: "DE01", entityName: "Acme GmbH" },
    ],
    uomStatus: "Active", usageYtd: 178, matchingAppliedYtd: 41, lastUsed: "2026-04-20",
    notes: "Applied during EMEA invoice validation where supplier weights are in imperial units.",
    activity: [
      { date: "2026-03-10T08:45:00Z", action: "ERP Sync", user: "System", details: "Synced from Oracle Fusion" },
    ],
  },
  {
    id: "UOM-004",
    fromUOM: "M", fromUOMDescription: "Metre",
    toUOM: "FT", toUOMDescription: "Foot",
    conversionFactor: 3.28084, conversionDirection: "multiply",
    uomCategory: "Length",
    erpSystemId: "SAP", lastSyncedAt: "2026-03-10T08:45:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ" },
      { entityCode: "CA01", entityName: "Acme Canada Ltd" },
    ],
    uomStatus: "Active", usageYtd: 62, matchingAppliedYtd: 18, lastUsed: "2026-03-14",
    notes: "Construction and facilities procurement. Supplier invoices in metres, PO in feet.",
    activity: [
      { date: "2026-03-10T08:45:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
      { date: "2026-02-01T11:00:00Z", action: "Created", user: "S. Patel", details: "Added for facilities supplier onboarding" },
    ],
  },
  {
    id: "UOM-005",
    fromUOM: "FT", fromUOMDescription: "Foot",
    toUOM: "M", toUOMDescription: "Metre",
    conversionFactor: 0.3048, conversionDirection: "multiply",
    uomCategory: "Length",
    erpSystemId: "Oracle", lastSyncedAt: "2026-03-10T08:45:00Z",
    entityAssignments: [
      { entityCode: "UK01", entityName: "Acme Corp UK Ltd" },
      { entityCode: "SG01", entityName: "Acme Singapore Pte Ltd" },
    ],
    uomStatus: "Active", usageYtd: 37, matchingAppliedYtd: 9, lastUsed: "2026-02-28",
    activity: [
      { date: "2026-03-10T08:45:00Z", action: "ERP Sync", user: "System", details: "Synced from Oracle Fusion" },
    ],
  },
  {
    id: "UOM-006",
    fromUOM: "L", fromUOMDescription: "Litre",
    toUOM: "GAL", toUOMDescription: "US Gallon",
    conversionFactor: 0.264172, conversionDirection: "multiply",
    uomCategory: "Volume",
    erpSystemId: "SAP", lastSyncedAt: "2026-03-10T08:45:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ" },
    ],
    uomStatus: "Active", usageYtd: 54, matchingAppliedYtd: 12, lastUsed: "2026-04-10",
    notes: "Chemical and consumable supplies. Supplier uses litres, ERP PO is in US gallons.",
    activity: [
      { date: "2026-03-10T08:45:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "UOM-007",
    fromUOM: "GAL", fromUOMDescription: "US Gallon",
    toUOM: "L", toUOMDescription: "Litre",
    conversionFactor: 3.78541, conversionDirection: "multiply",
    uomCategory: "Volume",
    erpSystemId: "SAP", lastSyncedAt: "2026-03-10T08:45:00Z",
    entityAssignments: [
      { entityCode: "UK01", entityName: "Acme Corp UK Ltd" },
      { entityCode: "DE01", entityName: "Acme GmbH" },
    ],
    uomStatus: "Active", usageYtd: 29, matchingAppliedYtd: 7, lastUsed: "2026-03-31",
    activity: [
      { date: "2026-03-10T08:45:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "UOM-008",
    fromUOM: "M2", fromUOMDescription: "Square Metre",
    toUOM: "SFT", toUOMDescription: "Square Foot",
    conversionFactor: 10.7639, conversionDirection: "multiply",
    uomCategory: "Area",
    erpSystemId: "Oracle", lastSyncedAt: "2026-03-10T08:45:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ" },
      { entityCode: "CA01", entityName: "Acme Canada Ltd" },
    ],
    uomStatus: "Active", usageYtd: 21, matchingAppliedYtd: 5, lastUsed: "2026-02-14",
    notes: "Real estate and workspace leasing invoices.",
    activity: [
      { date: "2026-03-10T08:45:00Z", action: "ERP Sync", user: "System", details: "Synced from Oracle Fusion" },
    ],
  },
  {
    id: "UOM-009",
    fromUOM: "PC", fromUOMDescription: "Piece",
    toUOM: "EA", toUOMDescription: "Each",
    conversionFactor: 1.0, conversionDirection: "multiply",
    uomCategory: "Quantity",
    erpSystemId: "NetSuite", lastSyncedAt: "2026-03-10T08:45:00Z",
    entityAssignments: [
      { entityCode: "SG01", entityName: "Acme Singapore Pte Ltd" },
    ],
    uomStatus: "Active", usageYtd: 133, matchingAppliedYtd: 22, lastUsed: "2026-04-22",
    notes: "APAC suppliers invoice in PC; NetSuite uses EA as the base quantity unit.",
    activity: [
      { date: "2026-03-10T08:45:00Z", action: "ERP Sync", user: "System", details: "Synced from NetSuite" },
    ],
  },
  {
    id: "UOM-010",
    fromUOM: "MT", fromUOMDescription: "Metric Tonne",
    toUOM: "KG", toUOMDescription: "Kilogram",
    conversionFactor: 1000.0, conversionDirection: "multiply",
    uomCategory: "Weight",
    erpSystemId: "SAP", lastSyncedAt: "2026-03-10T08:45:00Z",
    entityAssignments: [
      { entityCode: "DE01", entityName: "Acme GmbH" },
      { entityCode: "UK01", entityName: "Acme Corp UK Ltd" },
    ],
    uomStatus: "Active", usageYtd: 88, matchingAppliedYtd: 19, lastUsed: "2026-04-18",
    notes: "Raw material and bulk commodity purchasing. Suppliers invoice per metric tonne.",
    activity: [
      { date: "2026-03-10T08:45:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "UOM-011",
    fromUOM: "IN", fromUOMDescription: "Inch",
    toUOM: "CM", toUOMDescription: "Centimetre",
    conversionFactor: 2.54, conversionDirection: "multiply",
    uomCategory: "Length",
    erpSystemId: "D365", lastSyncedAt: "2026-03-10T08:45:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ" },
    ],
    uomStatus: "Inactive", usageYtd: 0, matchingAppliedYtd: 0,
    notes: "Deprecated — replaced by M→FT rule. Retained for historical match audit purposes.",
    activity: [
      { date: "2026-03-10T08:45:00Z", action: "ERP Sync", user: "System", details: "Synced from D365" },
      { date: "2026-01-10T14:00:00Z", action: "Deactivated", user: "J. Rivera", details: "Superseded by UOM-004 and UOM-005" },
    ],
  },
  {
    id: "UOM-012",
    fromUOM: "HR", fromUOMDescription: "Hour",
    toUOM: "DAY", toUOMDescription: "Day (8-hour)",
    conversionFactor: 0.125, conversionDirection: "multiply",
    uomCategory: "Time",
    erpSystemId: "Alevate", lastSyncedAt: "2026-03-10T08:45:00Z",
    entityAssignments: [
      { entityCode: "US01", entityName: "Acme Corp US HQ" },
      { entityCode: "UK01", entityName: "Acme Corp UK Ltd" },
      { entityCode: "SG01", entityName: "Acme Singapore Pte Ltd" },
    ],
    uomStatus: "Active", usageYtd: 196, matchingAppliedYtd: 47, lastUsed: "2026-04-26",
    notes: "Professional services and consulting invoices. Normalises hourly to day-rate POs assuming 8-hour working day.",
    activity: [
      { date: "2026-01-08T09:30:00Z", action: "Created", user: "S. Patel", details: "Alevate-managed rule for professional services" },
      { date: "2026-02-14T10:15:00Z", action: "Updated", user: "A. Torres", details: "Extended to SG01 entity" },
    ],
  },
];
