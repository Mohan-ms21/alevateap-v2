/**
 * Alevate AP v2.0 - Mongoose Schema Definitions
 * 
 * This file contains all MongoDB/Mongoose schema definitions for the application.
 * Each entity includes:
 * - TypeScript interface for type safety
 * - Mongoose Schema definition
 * - Insert/Update types using Zod or Pick/Omit patterns
 */

import mongoose, { Schema, Document } from 'mongoose';

// =============================================================================
// ENUMS & CONSTANTS
// =============================================================================

export const ERP_SYSTEMS = ['SAP', 'Oracle', 'NetSuite', 'Dynamics'] as const;
export type ERPSystem = typeof ERP_SYSTEMS[number];

export const PORTAL_STATUSES = ['not_invited', 'invited', 'registered', 'declined'] as const;
export type PortalStatus = typeof PORTAL_STATUSES[number];

export const RISK_LEVELS = ['low', 'medium', 'high', 'critical'] as const;
export type RiskLevel = typeof RISK_LEVELS[number];

export const BANK_STATUSES = ['verified', 'changed', 'unverified'] as const;
export type BankStatus = typeof BANK_STATUSES[number];

export const VENDOR_STATUSES = ['active', 'blocked', 'inactive'] as const;
export type VendorStatus = typeof VENDOR_STATUSES[number];

export const RULE_TYPES = [
  'validation', 
  'matching', 
  'coding_allocation', 
  'exception', 
  'auto_approval', 
  'routing'
] as const;
export type RuleType = typeof RULE_TYPES[number];

export const ROUTING_TYPES = ['sequential', 'parallel', 'line_split'] as const;
export type RoutingType = typeof ROUTING_TYPES[number];

export const MATCHING_MODELS = ['2_way_match', '3_way_match', '4_way_match', 'contract_compliance'] as const;
export type MatchingModel = typeof MATCHING_MODELS[number];

export const LOGIC_OPERATORS = ['AND', 'OR'] as const;
export type LogicOperator = typeof LOGIC_OPERATORS[number];

export const INVOICE_STATUSES = [
  'pending_extraction',
  'pending_validation',
  'pending_matching',
  'pending_coding',
  'pending_approval',
  'approved',
  'rejected',
  'posted',
  'paid'
] as const;
export type InvoiceStatus = typeof INVOICE_STATUSES[number];

export const USER_ROLES = [
  'ap_specialist',
  'ap_manager',
  'admin',
  'approver',
  'buyer',
  'requisitioner',
  'mdm_specialist'
] as const;
export type UserRole = typeof USER_ROLES[number];

// =============================================================================
// SUPPLIER / VENDOR
// =============================================================================

export interface ISupplier {
  _id: mongoose.Types.ObjectId;
  erpId: string;                        // External ID from ERP (e.g., "V-1001")
  name: string;
  sourceSystem: ERPSystem;
  companyCodes: string[];               // Multi-entity support (e.g., ["US-100", "DE-200"])
  isOneTimeSupplier: boolean;
  isBlocked: boolean;
  status: VendorStatus;
  portalStatus: PortalStatus;
  riskScore: number;                    // 0-100
  riskLevel: RiskLevel;
  bankStatus: BankStatus;
  spendYTD: number;
  spendLastYear: number;
  availableCredit: number;
  paymentTerms: string;                 // e.g., "Net 30", "2/10 Net 60"
  lastActivity: Date;
  lastActivityType: 'invoice' | 'login' | 'portal_update';
  contactEmail: string | null;
  contactPhone: string | null;
  taxId: string | null;
  address: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  } | null;
  bankDetails: {
    bankName: string;
    accountNumber: string;        // Last 4 digits only for display
    routingNumber: string;        // Last 4 digits only
    lastVerified: Date;
  } | null;
  createdAt: Date;
  updatedAt: Date;
  lastSyncedAt: Date;
}

export type ISupplierInsert = Omit<ISupplier, '_id' | 'createdAt' | 'updatedAt'>;
export type ISupplierUpdate = Partial<Omit<ISupplier, '_id' | 'createdAt'>>;

const SupplierSchema = new Schema<ISupplier>({
  erpId: { type: String, required: true, unique: true },
  name: { type: String, required: true, index: true },
  sourceSystem: { type: String, enum: ERP_SYSTEMS, required: true },
  companyCodes: [{ type: String }],
  isOneTimeSupplier: { type: Boolean, default: false },
  isBlocked: { type: Boolean, default: false },
  status: { type: String, enum: VENDOR_STATUSES, default: 'active' },
  portalStatus: { type: String, enum: PORTAL_STATUSES, default: 'not_invited' },
  riskScore: { type: Number, min: 0, max: 100, default: 50 },
  riskLevel: { type: String, enum: RISK_LEVELS, default: 'medium' },
  bankStatus: { type: String, enum: BANK_STATUSES, default: 'unverified' },
  spendYTD: { type: Number, default: 0 },
  spendLastYear: { type: Number, default: 0 },
  availableCredit: { type: Number, default: 0 },
  paymentTerms: { type: String, default: 'Net 30' },
  lastActivity: { type: Date },
  lastActivityType: { type: String, enum: ['invoice', 'login', 'portal_update'] },
  contactEmail: { type: String },
  contactPhone: { type: String },
  taxId: { type: String },
  address: {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: String
  },
  bankDetails: {
    bankName: String,
    accountNumber: String,
    routingNumber: String,
    lastVerified: Date
  },
  lastSyncedAt: { type: Date }
}, { timestamps: true });

export const Supplier = mongoose.model<ISupplier>('Supplier', SupplierSchema);

// =============================================================================
// INVOICE
// =============================================================================

export interface IInvoiceLineItem {
  lineNumber: number;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  glAccount: string | null;
  costCenter: string | null;
  projectCode: string | null;
  taxCode: string | null;
  taxAmount: number;
  poLineNumber: number | null;
}

export interface IInvoice {
  _id: mongoose.Types.ObjectId;
  invoiceNumber: string;
  supplierId: mongoose.Types.ObjectId;
  supplierName: string;                 // Denormalized for performance
  erpId: string | null;                 // ERP document number after posting
  companyCode: string;
  status: InvoiceStatus;
  invoiceDate: Date;
  dueDate: Date;
  receivedDate: Date;
  currency: string;
  totalAmount: number;
  taxAmount: number;
  netAmount: number;
  poNumber: string | null;
  poAmount: number | null;
  grnNumber: string | null;
  grnDate: Date | null;
  matchingStatus: 'pending' | 'matched' | 'partial' | 'exception';
  matchingScore: number;                // 0-100 confidence
  priceVariance: number;
  quantityVariance: number;
  lineItems: IInvoiceLineItem[];
  source: 'email' | 'scan' | 'edi' | 'portal' | 'e_invoice';
  sourceReference: string | null;       // Original filename, EDI ID, etc.
  attachments: {
    filename: string;
    blobUrl: string;
    mimeType: string;
    uploadedAt: Date;
  }[];
  exceptions: {
    code: string;
    message: string;
    severity: 'error' | 'warning' | 'info';
    createdAt: Date;
    resolvedAt: Date | null;
    resolvedBy: mongoose.Types.ObjectId | null;
  }[];
  approvals: {
    step: number;
    approverId: mongoose.Types.ObjectId;
    approverName: string;
    status: 'pending' | 'approved' | 'rejected';
    comment: string | null;
    decidedAt: Date | null;
  }[];
  currentApprovalStep: number;
  assignedTo: mongoose.Types.ObjectId | null;
  paymentTerms: string;
  paymentDate: Date | null;
  postedToErpAt: Date | null;
  aiConfidence: number;                 // OCR confidence 0-100
  processingNotes: string[];
  createdAt: Date;
  updatedAt: Date;
}

export type IInvoiceInsert = Omit<IInvoice, '_id' | 'createdAt' | 'updatedAt'>;
export type IInvoiceUpdate = Partial<Omit<IInvoice, '_id' | 'createdAt'>>;

const InvoiceSchema = new Schema<IInvoice>({
  invoiceNumber: { type: String, required: true },
  supplierId: { type: Schema.Types.ObjectId, ref: 'Supplier', required: true },
  supplierName: { type: String, required: true },
  erpId: { type: String },
  companyCode: { type: String, required: true },
  status: { type: String, enum: INVOICE_STATUSES, default: 'pending_extraction' },
  invoiceDate: { type: Date, required: true },
  dueDate: { type: Date, required: true },
  receivedDate: { type: Date, default: Date.now },
  currency: { type: String, default: 'USD' },
  totalAmount: { type: Number, required: true },
  taxAmount: { type: Number, default: 0 },
  netAmount: { type: Number, required: true },
  poNumber: { type: String },
  poAmount: { type: Number },
  grnNumber: { type: String },
  grnDate: { type: Date },
  matchingStatus: { type: String, enum: ['pending', 'matched', 'partial', 'exception'], default: 'pending' },
  matchingScore: { type: Number, default: 0 },
  priceVariance: { type: Number, default: 0 },
  quantityVariance: { type: Number, default: 0 },
  lineItems: [{
    lineNumber: Number,
    description: String,
    quantity: Number,
    unitPrice: Number,
    amount: Number,
    glAccount: String,
    costCenter: String,
    projectCode: String,
    taxCode: String,
    taxAmount: Number,
    poLineNumber: Number
  }],
  source: { type: String, enum: ['email', 'scan', 'edi', 'portal', 'e_invoice'], required: true },
  sourceReference: { type: String },
  attachments: [{
    filename: String,
    blobUrl: String,
    mimeType: String,
    uploadedAt: Date
  }],
  exceptions: [{
    code: String,
    message: String,
    severity: { type: String, enum: ['error', 'warning', 'info'] },
    createdAt: Date,
    resolvedAt: Date,
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' }
  }],
  approvals: [{
    step: Number,
    approverId: { type: Schema.Types.ObjectId, ref: 'User' },
    approverName: String,
    status: { type: String, enum: ['pending', 'approved', 'rejected'] },
    comment: String,
    decidedAt: Date
  }],
  currentApprovalStep: { type: Number, default: 0 },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
  paymentTerms: { type: String },
  paymentDate: { type: Date },
  postedToErpAt: { type: Date },
  aiConfidence: { type: Number, default: 0 },
  processingNotes: [{ type: String }]
}, { timestamps: true });

// Compound indexes for common queries
InvoiceSchema.index({ supplierId: 1, status: 1 });
InvoiceSchema.index({ companyCode: 1, status: 1 });
InvoiceSchema.index({ invoiceDate: -1 });

export const Invoice = mongoose.model<IInvoice>('Invoice', InvoiceSchema);

// =============================================================================
// BUSINESS RULE
// =============================================================================

export interface ICondition {
  id: string;
  field: string;
  operator: string;
  value: string;
}

export interface IConditionGroup {
  id: string;
  combinator: LogicOperator;
  conditions: ICondition[];
  groups: IConditionGroup[];           // Nested groups for complex logic
}

export interface IRuleAction {
  id: string;
  type: string;
  value: string;
  roleType?: string;
  roleValue?: string;
  auditComment?: string;
  approvalNote?: string;
}

export interface IMatchingConfig {
  model: MatchingModel;
  contractSource?: string;
  aiFeatures: {
    uomConversion: boolean;
    fuzzyMatch: boolean;
    fuzzyConfidence: number;
  };
  tolerances: {
    priceAmount: string;
    pricePercent: string;
    quantityPercent: string;
    excludeFreightTax: boolean;
    taxAmount: string;
    freightLogic: 'strict_match' | 'fixed_cap' | 'po_header_buffer';
    freightCap: string;
  };
  smartWait: {
    enabled: boolean;
    pollingDays: string;
    timeoutAction: 'raise_exception' | 'email_warehouse_mgr';
  };
}

export interface ILineSplitConfig {
  groupBy: 'cost_center' | 'project_code' | 'gl_account' | 'department' | 'item_category';
  routeTo: 'dynamic_owner' | 'specific_user' | 'specific_role';
  routeToValue: string;
  fallback: 'ap_manager' | 'auto_reject';
  headerChargesApproval: 'largest_line_owner' | 'separate_approval';
  postAction: 'mark_approved' | 'header_approver';
}

export interface IEntityScope {
  type: 'global' | 'specific';
  companyCodes: string[];
  erpSystems: string[];
}

export interface IBusinessRule {
  _id: mongoose.Types.ObjectId;
  name: string;
  description: string;
  ruleType: RuleType;
  phase: number;                        // 1-6 based on ruleType
  priority: number;                     // Execution order within phase
  conditionGroups: IConditionGroup;
  actions: IRuleAction[];
  isActive: boolean;
  isSystemRule: boolean;                // System rules cannot be deleted
  aiGenerated: boolean;
  stopProcessing: boolean;              // Flow control: stop or continue
  routingType?: RoutingType;
  approvalStrategy?: 'custom' | 'financial_policy';
  matchingConfig?: IMatchingConfig;
  lineSplitConfig?: ILineSplitConfig;
  scope: IEntityScope;
  metricsCount: number;                 // Invoices processed
  lastTriggeredAt: Date | null;
  conditionSummary: string;             // Human-readable summary
  createdBy: mongoose.Types.ObjectId;
  updatedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IBusinessRuleInsert = Omit<IBusinessRule, '_id' | 'createdAt' | 'updatedAt' | 'metricsCount' | 'lastTriggeredAt'>;
export type IBusinessRuleUpdate = Partial<Omit<IBusinessRule, '_id' | 'createdAt'>>;

const BusinessRuleSchema = new Schema<IBusinessRule>({
  name: { type: String, required: true },
  description: { type: String },
  ruleType: { type: String, enum: RULE_TYPES, required: true },
  phase: { type: Number, min: 1, max: 6, required: true },
  priority: { type: Number, default: 100 },
  conditionGroups: { type: Schema.Types.Mixed, required: true },
  actions: [{ type: Schema.Types.Mixed }],
  isActive: { type: Boolean, default: true },
  isSystemRule: { type: Boolean, default: false },
  aiGenerated: { type: Boolean, default: false },
  stopProcessing: { type: Boolean, default: false },
  routingType: { type: String, enum: ROUTING_TYPES },
  approvalStrategy: { type: String, enum: ['custom', 'financial_policy'] },
  matchingConfig: { type: Schema.Types.Mixed },
  lineSplitConfig: { type: Schema.Types.Mixed },
  scope: {
    type: { type: String, enum: ['global', 'specific'], default: 'global' },
    companyCodes: [{ type: String }],
    erpSystems: [{ type: String }]
  },
  metricsCount: { type: Number, default: 0 },
  lastTriggeredAt: { type: Date },
  conditionSummary: { type: String },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

BusinessRuleSchema.index({ ruleType: 1, priority: 1 });
BusinessRuleSchema.index({ isActive: 1, phase: 1 });

export const BusinessRule = mongoose.model<IBusinessRule>('BusinessRule', BusinessRuleSchema);

// =============================================================================
// USER
// =============================================================================

export interface IUser {
  _id: mongoose.Types.ObjectId;
  email: string;
  displayName: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  azureAdId: string;                    // Azure AD B2C object ID
  companyCodes: string[];               // Entities user can access
  department: string | null;
  manager: mongoose.Types.ObjectId | null;
  delegationOfAuthority: {
    limit: number;
    currency: string;
  } | null;
  preferences: {
    theme: 'light' | 'dark' | 'system';
    language: string;
    timezone: string;
    notifications: {
      email: boolean;
      inApp: boolean;
    };
  };
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type IUserInsert = Omit<IUser, '_id' | 'createdAt' | 'updatedAt'>;
export type IUserUpdate = Partial<Omit<IUser, '_id' | 'createdAt' | 'azureAdId'>>;

const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true },
  displayName: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  role: { type: String, enum: USER_ROLES, required: true },
  azureAdId: { type: String, required: true, unique: true },
  companyCodes: [{ type: String }],
  department: { type: String },
  manager: { type: Schema.Types.ObjectId, ref: 'User' },
  delegationOfAuthority: {
    limit: Number,
    currency: String
  },
  preferences: {
    theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
    language: { type: String, default: 'en' },
    timezone: { type: String, default: 'UTC' },
    notifications: {
      email: { type: Boolean, default: true },
      inApp: { type: Boolean, default: true }
    }
  },
  isActive: { type: Boolean, default: true },
  lastLoginAt: { type: Date }
}, { timestamps: true });

export const User = mongoose.model<IUser>('User', UserSchema);

// =============================================================================
// AUDIT LOG
// =============================================================================

export interface IAuditLog {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  userEmail: string;                    // Denormalized
  action: string;                       // e.g., "invoice.approved", "rule.created"
  entityType: 'invoice' | 'supplier' | 'rule' | 'user' | 'settings';
  entityId: mongoose.Types.ObjectId | string;
  entityName: string;                   // e.g., Invoice number, Supplier name
  changes: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  metadata: Record<string, any>;        // Additional context
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
}

export type IAuditLogInsert = Omit<IAuditLog, '_id' | 'createdAt'>;

const AuditLogSchema = new Schema<IAuditLog>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  userEmail: { type: String, required: true },
  action: { type: String, required: true },
  entityType: { type: String, enum: ['invoice', 'supplier', 'rule', 'user', 'settings'], required: true },
  entityId: { type: Schema.Types.Mixed, required: true },
  entityName: { type: String },
  changes: [{
    field: String,
    oldValue: Schema.Types.Mixed,
    newValue: Schema.Types.Mixed
  }],
  metadata: { type: Schema.Types.Mixed },
  ipAddress: { type: String },
  userAgent: { type: String }
}, { timestamps: { createdAt: true, updatedAt: false } });

AuditLogSchema.index({ entityType: 1, entityId: 1 });
AuditLogSchema.index({ userId: 1, createdAt: -1 });
AuditLogSchema.index({ createdAt: -1 });

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);

// =============================================================================
// GLOBAL SETTINGS
// =============================================================================

export interface IGlobalSettings {
  _id: mongoose.Types.ObjectId;
  tenantId: string;                     // Multi-tenant support
  companyProfile: {
    name: string;
    logo: string | null;
    timezone: string;
    fiscalYearStart: number;            // Month 1-12
    defaultCurrency: string;
  };
  financialPolicy: {
    delegationOfAuthority: {
      enabled: boolean;
      tiers: {
        name: string;
        limit: number;
        roles: string[];
      }[];
    };
    autoApprovalThreshold: number;
    requireDualApprovalAbove: number;
  };
  processingOptions: {
    defaultMatchingModel: MatchingModel;
    tolerances: {
      pricePercent: number;
      quantityPercent: number;
      taxAmount: number;
    };
    duplicateDetection: {
      enabled: boolean;
      windowDays: number;
    };
  };
  operationalKpis: {
    portalAdoptionTarget: number;       // 0-100%
    onboardingCriticalThreshold: number; // Days
    touchlessRateTarget: number;        // 0-100%
    processingTimeTarget: number;       // Hours
  };
  notifications: {
    emailEnabled: boolean;
    digestFrequency: 'immediate' | 'daily' | 'weekly';
    escalationHours: number;
  };
  updatedBy: mongoose.Types.ObjectId;
  updatedAt: Date;
}

export type IGlobalSettingsUpdate = Partial<Omit<IGlobalSettings, '_id' | 'tenantId'>>;

const GlobalSettingsSchema = new Schema<IGlobalSettings>({
  tenantId: { type: String, required: true, unique: true },
  companyProfile: {
    name: String,
    logo: String,
    timezone: { type: String, default: 'UTC' },
    fiscalYearStart: { type: Number, default: 1 },
    defaultCurrency: { type: String, default: 'USD' }
  },
  financialPolicy: {
    delegationOfAuthority: {
      enabled: { type: Boolean, default: false },
      tiers: [{
        name: String,
        limit: Number,
        roles: [String]
      }]
    },
    autoApprovalThreshold: { type: Number, default: 1000 },
    requireDualApprovalAbove: { type: Number, default: 50000 }
  },
  processingOptions: {
    defaultMatchingModel: { type: String, enum: MATCHING_MODELS, default: '3_way_match' },
    tolerances: {
      pricePercent: { type: Number, default: 2 },
      quantityPercent: { type: Number, default: 0 },
      taxAmount: { type: Number, default: 1 }
    },
    duplicateDetection: {
      enabled: { type: Boolean, default: true },
      windowDays: { type: Number, default: 90 }
    }
  },
  operationalKpis: {
    portalAdoptionTarget: { type: Number, default: 50 },
    onboardingCriticalThreshold: { type: Number, default: 14 },
    touchlessRateTarget: { type: Number, default: 70 },
    processingTimeTarget: { type: Number, default: 24 }
  },
  notifications: {
    emailEnabled: { type: Boolean, default: true },
    digestFrequency: { type: String, enum: ['immediate', 'daily', 'weekly'], default: 'daily' },
    escalationHours: { type: Number, default: 48 }
  },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: { updatedAt: true, createdAt: false } });

export const GlobalSettings = mongoose.model<IGlobalSettings>('GlobalSettings', GlobalSettingsSchema);

// =============================================================================
// COMPANY ENTITY (Multi-Entity Support)
// =============================================================================

export interface ICompanyEntity {
  _id: mongoose.Types.ObjectId;
  code: string;                         // e.g., "US-100"
  name: string;                         // e.g., "North America HQ"
  region: string;                       // e.g., "Americas"
  erpSystem: ERPSystem;
  currency: string;
  timezone: string;
  isActive: boolean;
  erpConnection: {
    host: string;
    clientId: string;
    lastSyncAt: Date | null;
    syncStatus: 'connected' | 'error' | 'pending';
  };
  createdAt: Date;
  updatedAt: Date;
}

const CompanyEntitySchema = new Schema<ICompanyEntity>({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  region: { type: String, required: true },
  erpSystem: { type: String, enum: ERP_SYSTEMS, required: true },
  currency: { type: String, default: 'USD' },
  timezone: { type: String, default: 'UTC' },
  isActive: { type: Boolean, default: true },
  erpConnection: {
    host: String,
    clientId: String,
    lastSyncAt: Date,
    syncStatus: { type: String, enum: ['connected', 'error', 'pending'], default: 'pending' }
  }
}, { timestamps: true });

export const CompanyEntity = mongoose.model<ICompanyEntity>('CompanyEntity', CompanyEntitySchema);
