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
  validationErrors: number;
  unmappedCodes: number;
}

export const entitySummaries: EntitySummary[] = [
  { id: "gl-accounts", title: "GL Accounts", slug: "gl-accounts", description: "General Ledger accounts for invoice posting", icon: Wallet, recordCount: 1247, lastSyncTime: "Today, 09:12 AM", lastSyncMinutesAgo: 45, status: "active", validationErrors: 3, unmappedCodes: 12 },
  { id: "cost-centers", title: "Cost Centers", slug: "cost-centers", description: "Cost center allocations for expense tracking", icon: Building, recordCount: 342, lastSyncTime: "Today, 08:30 AM", lastSyncMinutesAgo: 90, status: "active", validationErrors: 0, unmappedCodes: 5 },
  { id: "profit-centers", title: "Profit Centers", slug: "profit-centers", description: "Profit center assignments for revenue tracking", icon: TrendingUp, recordCount: 156, lastSyncTime: "Today, 09:00 AM", lastSyncMinutesAgo: 60, status: "active", validationErrors: 1, unmappedCodes: 2 },
  { id: "order-numbers", title: "Order Numbers", slug: "order-numbers", description: "Internal order numbers for project tracking", icon: Hash, recordCount: 523, lastSyncTime: "Yesterday, 11:45 PM", lastSyncMinutesAgo: 580, status: "stale", validationErrors: 0, unmappedCodes: 8 },
  { id: "wbs-elements", title: "WBS Elements", slug: "wbs-elements", description: "Work Breakdown Structure elements for projects", icon: Network, recordCount: 891, lastSyncTime: "Yesterday, 11:45 PM", lastSyncMinutesAgo: 580, status: "stale", validationErrors: 2, unmappedCodes: 15 },
  { id: "tax-codes", title: "Tax Codes", slug: "tax-codes", description: "Standard and withholding tax codes for invoices", icon: Receipt, recordCount: 48, lastSyncTime: "Today, 09:10 AM", lastSyncMinutesAgo: 50, status: "active", validationErrors: 0, unmappedCodes: 0 },
  { id: "currencies", title: "Currencies", slug: "currencies", description: "Currency codes and exchange rate configurations", icon: Coins, recordCount: 32, lastSyncTime: "Today, 08:00 AM", lastSyncMinutesAgo: 120, status: "active", validationErrors: 0, unmappedCodes: 0 },
  { id: "payment-methods", title: "Payment Methods", slug: "payment-methods", description: "Available payment methods for vendor payments", icon: CreditCard, recordCount: 12, lastSyncTime: "Today, 07:30 AM", lastSyncMinutesAgo: 150, status: "active", validationErrors: 0, unmappedCodes: 1 },
  { id: "payment-terms", title: "Payment Terms", slug: "payment-terms", description: "Payment term configurations and discount conditions", icon: Clock, recordCount: 24, lastSyncTime: "Today, 07:30 AM", lastSyncMinutesAgo: 150, status: "active", validationErrors: 0, unmappedCodes: 0 },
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
  accountType: "P&L" | "Balance Sheet" | "Statistical";
  accountGroup: string;
  companyCode: string;
  companyCodes: string[];
  status: "active" | "blocked" | "inactive";
  lastUsedDate: string;
  validFromDate: string;
  validToDate: string | null;
  isControlAccount: boolean;
  reconciliationAccount: string | null;
  taxCategory: string;
  postingRestrictions: string;
  currencyRestrictions: string;
  erp: string;
  usageYTD: number;
  postedValueYTD: number;
  avgTransactionValue: number;
  alevateMapping: string | null;
  createdDate: string;
  recentPostings: { invoiceNumber: string; date: string; amount: number; postedBy: string }[];
  entityAssignments: { code: string; name: string; erp: string; status: "active" | "blocked" }[];
  activity: { date: string; action: string; user: string; details: string }[];
}

export const glAccountsData: GLAccount[] = [
  {
    id: "GL-001", accountNumber: "400000", description: "Revenue - Products", accountType: "P&L", accountGroup: "Revenue Accounts",
    companyCode: "US01", companyCodes: ["US01", "US02", "CA01", "UK01"], status: "active", lastUsedDate: "2026-03-08",
    validFromDate: "2020-01-01", validToDate: null, isControlAccount: false,
    reconciliationAccount: null, taxCategory: "Output Tax Standard", postingRestrictions: "None", currencyRestrictions: "USD, EUR, GBP, CAD",
    erp: "SAP", usageYTD: 1247, postedValueYTD: 8420000, avgTransactionValue: 6752, alevateMapping: "REV-PROD", createdDate: "2020-01-01",
    recentPostings: [
      { invoiceNumber: "INV-2026-0892", date: "2026-03-08", amount: 8450, postedBy: "System" },
      { invoiceNumber: "INV-2026-0880", date: "2026-03-07", amount: 12300, postedBy: "System" },
      { invoiceNumber: "INV-2026-0875", date: "2026-03-06", amount: 4200, postedBy: "J. Martinez" },
      { invoiceNumber: "INV-2026-0861", date: "2026-03-05", amount: 15600, postedBy: "System" },
      { invoiceNumber: "INV-2026-0849", date: "2026-03-04", amount: 3100, postedBy: "System" },
    ],
    entityAssignments: [
      { code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" },
      { code: "US02", name: "Acme Corp US West", erp: "SAP", status: "active" },
      { code: "CA01", name: "Acme Canada Ltd", erp: "SAP", status: "active" },
      { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" },
    ],
    activity: [
      { date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
      { date: "2026-03-01T14:30:00Z", action: "Description Updated", user: "System", details: "ERP sync updated description" },
      { date: "2026-01-15T10:00:00Z", action: "Entity Added", user: "Admin", details: "Added to UK01 entity" },
    ],
  },
  {
    id: "GL-002", accountNumber: "500000", description: "Cost of Goods Sold", accountType: "P&L", accountGroup: "COGS",
    companyCode: "US01", companyCodes: ["US01", "US02", "DE01"], status: "active", lastUsedDate: "2026-03-08",
    validFromDate: "2020-01-01", validToDate: null, isControlAccount: false,
    reconciliationAccount: null, taxCategory: "Input Tax Deductible", postingRestrictions: "None", currencyRestrictions: "All currencies",
    erp: "SAP", usageYTD: 892, postedValueYTD: 4210000, avgTransactionValue: 4720, alevateMapping: "COGS-STD", createdDate: "2020-01-01",
    recentPostings: [
      { invoiceNumber: "INV-2026-0891", date: "2026-03-08", amount: 5200, postedBy: "System" },
      { invoiceNumber: "INV-2026-0879", date: "2026-03-07", amount: 8900, postedBy: "System" },
    ],
    entityAssignments: [
      { code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" },
      { code: "US02", name: "Acme Corp US West", erp: "SAP", status: "active" },
      { code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" },
    ],
    activity: [
      { date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-003", accountNumber: "600100", description: "Software Licenses - SaaS Subscriptions", accountType: "P&L", accountGroup: "Operating Expenses",
    companyCode: "US01", companyCodes: ["US01", "UK01", "DE01", "FR01", "SG01", "AU01", "JP01", "IN01", "CA01", "BR01", "AE01", "US02"], status: "active", lastUsedDate: "2026-03-07",
    validFromDate: "2020-01-01", validToDate: null, isControlAccount: false,
    reconciliationAccount: null, taxCategory: "Input Tax Deductible", postingRestrictions: "None", currencyRestrictions: "USD, EUR, GBP only",
    erp: "SAP", usageYTD: 847, postedValueYTD: 2400000, avgTransactionValue: 2834, alevateMapping: "OPEX-SW", createdDate: "2020-01-01",
    recentPostings: [
      { invoiceNumber: "INV-2026-0888", date: "2026-03-07", amount: 3200, postedBy: "System" },
      { invoiceNumber: "INV-2026-0872", date: "2026-03-06", amount: 1800, postedBy: "System" },
      { invoiceNumber: "INV-2026-0865", date: "2026-03-05", amount: 4500, postedBy: "K. Chen" },
      { invoiceNumber: "INV-2026-0852", date: "2026-03-04", amount: 2100, postedBy: "System" },
      { invoiceNumber: "INV-2026-0841", date: "2026-03-03", amount: 950, postedBy: "System" },
    ],
    entityAssignments: [
      { code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" },
      { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" },
      { code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" },
      { code: "FR01", name: "Acme France SAS", erp: "SAP", status: "active" },
      { code: "SG01", name: "Acme Singapore Pte Ltd", erp: "SAP", status: "active" },
      { code: "AU01", name: "Acme Australia Pty Ltd", erp: "NetSuite", status: "active" },
      { code: "JP01", name: "Acme Japan KK", erp: "SAP", status: "active" },
      { code: "IN01", name: "Acme India Pvt Ltd", erp: "Oracle", status: "active" },
      { code: "CA01", name: "Acme Canada Ltd", erp: "SAP", status: "active" },
      { code: "BR01", name: "Acme Brasil SA", erp: "Oracle", status: "active" },
      { code: "AE01", name: "Acme MEA FZE", erp: "Oracle", status: "active" },
      { code: "US02", name: "Acme Corp US West", erp: "SAP", status: "active" },
    ],
    activity: [
      { date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
      { date: "2026-02-15T11:00:00Z", action: "Entity Added", user: "Admin", details: "Added to BR01 and AE01 entities" },
    ],
  },
  {
    id: "GL-004", accountNumber: "600200", description: "Travel & Entertainment", accountType: "P&L", accountGroup: "Operating Expenses",
    companyCode: "US01", companyCodes: ["US01", "CA01"], status: "active", lastUsedDate: "2026-03-06",
    validFromDate: "2020-01-01", validToDate: null, isControlAccount: false,
    reconciliationAccount: null, taxCategory: "Input Tax Deductible", postingRestrictions: "None", currencyRestrictions: "All currencies",
    erp: "SAP", usageYTD: 423, postedValueYTD: 890000, avgTransactionValue: 2104, alevateMapping: "OPEX-TRV", createdDate: "2020-01-01",
    recentPostings: [
      { invoiceNumber: "INV-2026-0870", date: "2026-03-06", amount: 1500, postedBy: "System" },
    ],
    entityAssignments: [
      { code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" },
      { code: "CA01", name: "Acme Canada Ltd", erp: "SAP", status: "active" },
    ],
    activity: [
      { date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-005", accountNumber: "600300", description: "Professional Services & Consulting", accountType: "P&L", accountGroup: "Operating Expenses",
    companyCode: "US01", companyCodes: ["US01", "UK01", "DE01"], status: "active", lastUsedDate: "2026-03-08",
    validFromDate: "2020-06-01", validToDate: null, isControlAccount: false,
    reconciliationAccount: null, taxCategory: "Input Tax Deductible", postingRestrictions: "Requires cost center", currencyRestrictions: "USD, EUR, GBP",
    erp: "SAP", usageYTD: 312, postedValueYTD: 1850000, avgTransactionValue: 5929, alevateMapping: "OPEX-CONS", createdDate: "2020-06-01",
    recentPostings: [
      { invoiceNumber: "INV-2026-0890", date: "2026-03-08", amount: 12000, postedBy: "System" },
      { invoiceNumber: "INV-2026-0878", date: "2026-03-07", amount: 7500, postedBy: "System" },
    ],
    entityAssignments: [
      { code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" },
      { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" },
      { code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" },
    ],
    activity: [
      { date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-006", accountNumber: "110000", description: "Cash and Cash Equivalents", accountType: "Balance Sheet", accountGroup: "Current Assets",
    companyCode: "US01", companyCodes: ["US01", "UK01"], status: "active", lastUsedDate: "2026-03-08",
    validFromDate: "2019-01-01", validToDate: null, isControlAccount: true,
    reconciliationAccount: "199100", taxCategory: "Not Applicable", postingRestrictions: "Posting blocked for manual entries", currencyRestrictions: "USD, GBP",
    erp: "SAP", usageYTD: 2150, postedValueYTD: 45000000, avgTransactionValue: 20930, alevateMapping: "BS-CASH", createdDate: "2019-01-01",
    recentPostings: [
      { invoiceNumber: "INV-2026-0893", date: "2026-03-08", amount: 25000, postedBy: "System" },
      { invoiceNumber: "INV-2026-0889", date: "2026-03-08", amount: 18000, postedBy: "System" },
    ],
    entityAssignments: [
      { code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" },
      { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" },
    ],
    activity: [
      { date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-007", accountNumber: "120000", description: "Accounts Receivable", accountType: "Balance Sheet", accountGroup: "Current Assets",
    companyCode: "UK01", companyCodes: ["UK01", "DE01"], status: "active", lastUsedDate: "2026-03-07",
    validFromDate: "2019-01-01", validToDate: null, isControlAccount: true,
    reconciliationAccount: "199200", taxCategory: "Not Applicable", postingRestrictions: "Auto-posting only", currencyRestrictions: "GBP, EUR",
    erp: "SAP", usageYTD: 1560, postedValueYTD: 32000000, avgTransactionValue: 20513, alevateMapping: "BS-AR", createdDate: "2019-01-01",
    recentPostings: [
      { invoiceNumber: "INV-2026-0876", date: "2026-03-07", amount: 14200, postedBy: "System" },
    ],
    entityAssignments: [
      { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" },
      { code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" },
    ],
    activity: [
      { date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-008", accountNumber: "210000", description: "Accounts Payable", accountType: "Balance Sheet", accountGroup: "Current Liabilities",
    companyCode: "US01", companyCodes: ["US01", "UK01", "DE01"], status: "active", lastUsedDate: "2026-03-08",
    validFromDate: "2019-01-01", validToDate: null, isControlAccount: true,
    reconciliationAccount: "299100", taxCategory: "Not Applicable", postingRestrictions: "Auto-posting only", currencyRestrictions: "All currencies",
    erp: "SAP", usageYTD: 3420, postedValueYTD: 78000000, avgTransactionValue: 22807, alevateMapping: "BS-AP", createdDate: "2019-01-01",
    recentPostings: [
      { invoiceNumber: "INV-2026-0894", date: "2026-03-08", amount: 32000, postedBy: "System" },
      { invoiceNumber: "INV-2026-0887", date: "2026-03-07", amount: 19500, postedBy: "System" },
      { invoiceNumber: "INV-2026-0882", date: "2026-03-07", amount: 8700, postedBy: "System" },
    ],
    entityAssignments: [
      { code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" },
      { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" },
      { code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" },
    ],
    activity: [
      { date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-009", accountNumber: "600400", description: "Marketing & Advertising Expenses", accountType: "P&L", accountGroup: "Operating Expenses",
    companyCode: "CA01", companyCodes: ["CA01"], status: "blocked", lastUsedDate: "2025-12-15",
    validFromDate: "2021-01-01", validToDate: "2026-06-30", isControlAccount: false,
    reconciliationAccount: null, taxCategory: "Input Tax Deductible", postingRestrictions: "Account blocked - pending review", currencyRestrictions: "CAD only",
    erp: "SAP", usageYTD: 0, postedValueYTD: 0, avgTransactionValue: 0, alevateMapping: null, createdDate: "2021-01-01",
    recentPostings: [],
    entityAssignments: [
      { code: "CA01", name: "Acme Canada Ltd", erp: "SAP", status: "blocked" },
    ],
    activity: [
      { date: "2026-01-10T16:00:00Z", action: "Account Blocked", user: "R. Patel", details: "Blocked pending budget review" },
      { date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-010", accountNumber: "700100", description: "Depreciation Expense", accountType: "P&L", accountGroup: "Non-Cash Expenses",
    companyCode: "US01", companyCodes: ["US01", "UK01", "DE01", "SG01"], status: "active", lastUsedDate: "2026-02-28",
    validFromDate: "2019-01-01", validToDate: null, isControlAccount: false,
    reconciliationAccount: null, taxCategory: "Not Tax Relevant", postingRestrictions: "Month-end only", currencyRestrictions: "All currencies",
    erp: "SAP", usageYTD: 48, postedValueYTD: 1200000, avgTransactionValue: 25000, alevateMapping: "OPEX-DEPR", createdDate: "2019-01-01",
    recentPostings: [
      { invoiceNumber: "JE-2026-0028", date: "2026-02-28", amount: 125000, postedBy: "System" },
    ],
    entityAssignments: [
      { code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" },
      { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" },
      { code: "DE01", name: "Acme GmbH", erp: "SAP", status: "active" },
      { code: "SG01", name: "Acme Singapore Pte Ltd", erp: "SAP", status: "active" },
    ],
    activity: [
      { date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-011", accountNumber: "600500", description: "Utilities & Facilities", accountType: "P&L", accountGroup: "Operating Expenses",
    companyCode: "US01", companyCodes: ["US01", "CA01", "UK01"], status: "active", lastUsedDate: "2026-03-05",
    validFromDate: "2020-01-01", validToDate: null, isControlAccount: false,
    reconciliationAccount: null, taxCategory: "Input Tax Deductible", postingRestrictions: "None", currencyRestrictions: "All currencies",
    erp: "SAP", usageYTD: 187, postedValueYTD: 560000, avgTransactionValue: 2994, alevateMapping: null, createdDate: "2020-01-01",
    recentPostings: [
      { invoiceNumber: "INV-2026-0860", date: "2026-03-05", amount: 2800, postedBy: "System" },
    ],
    entityAssignments: [
      { code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" },
      { code: "CA01", name: "Acme Canada Ltd", erp: "SAP", status: "active" },
      { code: "UK01", name: "Acme Corp UK Ltd", erp: "SAP", status: "active" },
    ],
    activity: [
      { date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
  {
    id: "GL-012", accountNumber: "600600", description: "Insurance Premiums", accountType: "P&L", accountGroup: "Operating Expenses",
    companyCode: "US01", companyCodes: ["US01"], status: "active", lastUsedDate: "2026-02-15",
    validFromDate: "2020-01-01", validToDate: null, isControlAccount: false,
    reconciliationAccount: null, taxCategory: "Input Tax Deductible", postingRestrictions: "None", currencyRestrictions: "USD only",
    erp: "SAP", usageYTD: 24, postedValueYTD: 180000, avgTransactionValue: 7500, alevateMapping: null, createdDate: "2020-01-01",
    recentPostings: [
      { invoiceNumber: "INV-2026-0810", date: "2026-02-15", amount: 15000, postedBy: "System" },
    ],
    entityAssignments: [
      { code: "US01", name: "Acme Corp US HQ", erp: "SAP", status: "active" },
    ],
    activity: [
      { date: "2026-03-08T09:12:00Z", action: "ERP Sync", user: "System", details: "Synced from SAP S/4HANA" },
    ],
  },
];

export const masterDataSummaryKPIs = {
  totalRecords: entitySummaries.reduce((sum, e) => sum + e.recordCount, 0),
  entityCoverage: Math.round((entitySummaries.filter(e => e.recordCount > 0).length / entitySummaries.length) * 100),
  activeEntityCount: entitySummaries.filter(e => e.recordCount > 0).length,
  staleDataCount: entitySummaries.filter(e => e.lastSyncMinutesAgo > 360).length,
  validationErrors: entitySummaries.reduce((sum, e) => sum + e.validationErrors, 0),
  validationErrorEntityCount: entitySummaries.filter(e => e.validationErrors > 0).length,
  unmappedCodes: entitySummaries.reduce((sum, e) => sum + e.unmappedCodes, 0),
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
