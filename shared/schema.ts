import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, decimal, boolean, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  tenantId: varchar("tenant_id").notNull(),
});

export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  
  // Basic Invoice Info
  invoiceNumber: text("invoice_number").notNull(),
  documentNumber: text("document_number"),
  status: text("status").notNull(),
  invoiceType: text("invoice_type"),
  source: text("source"),
  sourceName: text("source_name"),
  
  // Company & Organizational
  companyCode: text("company_code"),
  fiscalYear: text("fiscal_year"),
  purchasingOrganization: text("purchasing_organization"),
  purchasingGroup: text("purchasing_group"),
  plant: text("plant"),
  documentType: text("document_type"),
  logicalSystem: text("logical_system"),
  
  // Supplier/Vendor Information
  vendorName: text("vendor_name").notNull(),
  vendorNumber: text("vendor_number"),
  vendorId: varchar("vendor_id"),
  supplierVatId: text("supplier_vat_id"),
  
  // Amounts & Financial
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  netAmount: decimal("net_amount", { precision: 12, scale: 2 }),
  balanceAmount: decimal("balance_amount", { precision: 12, scale: 2 }),
  taxAmount: decimal("tax_amount", { precision: 12, scale: 2 }),
  discountAmount1: decimal("discount_amount_1", { precision: 12, scale: 2 }),
  discountAmount2: decimal("discount_amount_2", { precision: 12, scale: 2 }),
  currency: text("currency").notNull().default('USD'),
  
  // Dates
  receiptDate: timestamp("receipt_date"),
  receiptTime: text("receipt_time"),
  documentDate: timestamp("document_date"),
  invoiceDate: timestamp("invoice_date").notNull(),
  postingDate: timestamp("posting_date"),
  baselineDate: timestamp("baseline_date"),
  dueDate1: timestamp("due_date_1"),
  dueDate2: timestamp("due_date_2"),
  netDueDate: timestamp("net_due_date"),
  dueDate: timestamp("due_date"),
  transactionDate: timestamp("transaction_date"),
  clearingDate: timestamp("clearing_date"),
  
  // Tax Information
  taxCode: text("tax_code"),
  taxRate: decimal("tax_rate", { precision: 5, scale: 2 }),
  buyerVatId: text("buyer_vat_id"),
  
  // Payment Information
  paymentTerm: text("payment_term"),
  paymentMethod: text("payment_method"),
  paymentMethodSupplement: text("payment_method_supplement"),
  paymentReference: text("payment_reference"),
  iban: text("iban"),
  checkNumber: text("check_number"),
  
  // Purchase Order & Logistics
  poNumber: text("po_number"),
  entrySheet: text("entry_sheet"),
  deliveryNote: text("delivery_note"),
  
  // Document References
  referenceNumber: text("reference_number"),
  recordNumber: text("record_number"),
  recordType: text("record_type"),
  clearingDocument: text("clearing_document"),
  
  // Text & Descriptions
  text: text("text"),
  documentHeaderText: text("document_header_text"),
  description: text("description"),
  
  // SmartEye/OCR Fields
  smarteyeDocumentId: text("smarteye_document_id"),
  smarteyeOriginalFileName: text("smarteye_original_file_name"),
  smarteyeMessageNumber: text("smarteye_message_number"),
  image: text("image"),
  imageUrl: text("image_url"),
  
  // System Fields
  userName: text("user_name"),
  erp: text("erp"),
  reportingCountry: text("reporting_country"),
  ticketType: text("ticket_type"),
  expressProcessing: boolean("express_processing"),
  
  // GL & Cost Accounting
  glCode: text("gl_code"),
  
  // Structured Data (JSONB)
  lineItems: jsonb("line_items").$type<Array<{
    poNumber?: string;
    poItemNumber?: string;
    netValue: number;
    description: string;
    companyCode?: string;
    costCenter?: string;
    orderNumber?: string;
    glAccount?: string;
    taxCode?: string;
    taxJurisdiction?: string;
    profitCenter?: string;
    materialNumber?: string;
    assetTransactionType?: string;
    referenceDate?: string;
    quantity: number;
    unitOfMeasure?: string;
    amountType?: string;
  }>>(),
  
  taxFields: jsonb("tax_fields").$type<{
    standardTax?: Array<{
      taxCode: string;
      taxRate: number;
      taxAmount: number;
      baseAmount: number;
    }>;
    withholdingTax?: Array<{
      taxCode: string;
      taxRate: number;
      taxAmount: number;
      baseAmount: number;
    }>;
  }>(),
  
  attachments: jsonb("attachments").$type<Array<{
    id: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    uploadedAt: string;
    url: string;
  }>>(),
  
  links: jsonb("links").$type<Array<{
    id: string;
    type: string;
    documentNumber: string;
    description: string;
    url: string;
  }>>(),
  
  contactDetails: jsonb("contact_details").$type<{
    name?: string;
    email?: string;
    phone?: string;
    department?: string;
  }>(),
  
  creditReason: text("credit_reason"),
  
  // AI & Workflow Fields
  aiConfidence: decimal("ai_confidence", { precision: 5, scale: 2 }),
  aiReasoning: text("ai_reasoning"),
  exceptionType: text("exception_type"),
  assignedTo: varchar("assigned_to"),
  approvedBy: varchar("approved_by"),
  approvedAt: timestamp("approved_at"),
  postedAt: timestamp("posted_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const businessRules = pgTable("business_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  ruleType: text("rule_type").notNull(),
  conditions: jsonb("conditions").notNull(),
  actions: jsonb("actions").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  aiGenerated: boolean("ai_generated").notNull().default(false),
  confidenceScore: decimal("confidence_score", { precision: 5, scale: 2 }),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const aiInsights = pgTable("ai_insights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  insightType: text("insight_type").notNull(),
  category: text("category").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  recommendation: text("recommendation"),
  impact: text("impact"),
  confidence: decimal("confidence", { precision: 5, scale: 2 }),
  relatedEntityId: varchar("related_entity_id"),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const approvalWorkflows = pgTable("approval_workflows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  name: text("name").notNull(),
  approvalMatrix: jsonb("approval_matrix").notNull().$type<Array<{
    level: number;
    amountThreshold: number;
    approverRoles: string[];
    approverIds?: string[];
  }>>(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── Version table (persisted to PostgreSQL) ───────────────────────────────────
export const appVersions = pgTable("app_versions", {
  id: text("id").primaryKey(),
  number: text("number").notNull(),
  status: text("status").notNull(),
  isCurrentBaseline: boolean("is_current_baseline").notNull().default(false),
  createdDate: text("created_date").notNull(),
  lastUpdatedDate: text("last_updated_date").notNull(),
  description: text("description").notNull().default(""),
  implementationNote: text("implementation_note").notNull().default(""),
  changes: text("changes").notNull().default(""),
  developmentRelevance: text("development_relevance").notNull().default(""),
  archived: boolean("archived").notNull().default(false),
});

// ── Version types (shared between client and server) ──────────────────────────
export type VersionStatus =
  | "Approved for development"
  | "Draft"
  | "Experimental"
  | "Deprecated";

export interface AppVersion {
  id: string;
  number: string;
  status: VersionStatus;
  isCurrentBaseline: boolean;
  createdDate: string;
  lastUpdatedDate: string;
  description: string;
  implementationNote: string;
  changes: string;
  developmentRelevance: string;
  archived: boolean;
}

export const INITIAL_VERSIONS: AppVersion[] = [
  {
    id: "v2-0",
    number: "2.0",
    status: "Approved for development",
    isCurrentBaseline: true,
    createdDate: "2026-03-01",
    lastUpdatedDate: "2026-05-15",
    description: "Full AP automation platform with AI matching, approval workflows, and ERP integration.",
    implementationNote: "This is the stable baseline. Use this version as the ground truth for all sprint work until v2.1 is promoted.",
    changes: "AI-powered invoice matching, 6-phase business rules engine, multi-role RBAC, ERP integration layer.",
    developmentRelevance: "Current development baseline — all active sprints target this scope.",
    archived: false,
  },
  {
    id: "v2-1",
    number: "2.1",
    status: "Draft",
    isCurrentBaseline: false,
    createdDate: "2026-05-20",
    lastUpdatedDate: "2026-06-18",
    description: "Adds supplier self-service portal and enhanced exception analytics dashboard.",
    implementationNote: "Work in progress. Supplier portal design not yet signed off. Do not implement until promoted to approved.",
    changes: "Supplier portal MVP, exception drill-down analytics, bulk approval actions, notification email templates.",
    developmentRelevance: "Under review. Not yet approved for development. Reference only.",
    archived: false,
  },
  {
    id: "v2-2-exp",
    number: "2.2-exp",
    status: "Experimental",
    isCurrentBaseline: false,
    createdDate: "2026-06-01",
    lastUpdatedDate: "2026-06-22",
    description: "Explores real-time AI agent co-pilot for exception resolution using LLM-guided suggestions.",
    implementationNote: "Experimental only — not committed to roadmap. Tech spike in progress. May be abandoned.",
    changes: "AI co-pilot panel in Resolution Center, streaming LLM suggestions, agent action logging.",
    developmentRelevance: "Experimental spike. Not approved for production development.",
    archived: false,
  },
  {
    id: "v1-5",
    number: "1.5",
    status: "Deprecated",
    isCurrentBaseline: false,
    createdDate: "2025-10-01",
    lastUpdatedDate: "2026-02-28",
    description: "Manual AP processing with basic three-way matching and linear approval chains.",
    implementationNote: "Deprecated by v2.0. Keep for historical reference only.",
    changes: "Three-way matching, sequential approvals, basic vendor master, PDF invoice upload.",
    developmentRelevance: "No longer relevant for active development. Historical reference only.",
    archived: false,
  },
  {
    id: "v1-0",
    number: "1.0",
    status: "Deprecated",
    isCurrentBaseline: false,
    createdDate: "2025-04-01",
    lastUpdatedDate: "2025-09-30",
    description: "Initial prototype for AP automation concept validation.",
    implementationNote: "Deprecated. Do not reference for implementation decisions.",
    changes: "Invoice capture, manual routing, basic vendor list, export to CSV.",
    developmentRelevance: "Deprecated — no relevance to current scope.",
    archived: false,
  },
];

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertInvoiceSchema = createInsertSchema(invoices).omit({ id: true, createdAt: true });
export const insertBusinessRuleSchema = createInsertSchema(businessRules).omit({ id: true, createdAt: true });
export const insertAiInsightSchema = createInsertSchema(aiInsights).omit({ id: true, createdAt: true });
export const insertApprovalWorkflowSchema = createInsertSchema(approvalWorkflows).omit({ id: true, createdAt: true });

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoices.$inferSelect;
export type InsertBusinessRule = z.infer<typeof insertBusinessRuleSchema>;
export type BusinessRule = typeof businessRules.$inferSelect;
export type InsertAiInsight = z.infer<typeof insertAiInsightSchema>;
export type AiInsight = typeof aiInsights.$inferSelect;
export type InsertApprovalWorkflow = z.infer<typeof insertApprovalWorkflowSchema>;
export type ApprovalWorkflow = typeof approvalWorkflows.$inferSelect;
