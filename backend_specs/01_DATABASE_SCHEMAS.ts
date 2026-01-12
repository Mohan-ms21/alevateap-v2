/**
 * Alevate AP v2.0 - Rule Engine Database Schemas
 * 
 * MongoDB/Mongoose Schema Definitions for:
 * 1. FieldSettings - Invoice field configuration
 * 2. GlobalSettings - System-wide configuration including DoA tiers
 * 3. BusinessRule - 6-phase rule engine schema
 * 
 * Target: MEAN Stack (MongoDB, Express, Angular, Node.js) on Azure
 */

import mongoose, { Schema, Document, Types } from 'mongoose';

// =============================================================================
// ENUMS & CONSTANTS
// =============================================================================

export const RULE_PHASES = {
  DATA_QUALITY: 1,
  MATCHING: 2,
  CODING: 3,
  EXCEPTION: 4,
  AUTO_APPROVAL: 5,
  ROUTING: 6
} as const;

export const RULE_TYPES = [
  'validation',        // Phase 1: Data Quality
  'matching',          // Phase 2: Matching
  'coding_allocation', // Phase 3: Coding & Allocation
  'exception',         // Phase 4: Exception
  'auto_approval',     // Phase 5: Auto-Approval
  'routing'            // Phase 6: Approval Routing
] as const;
export type RuleType = typeof RULE_TYPES[number];

export const LOGIC_OPERATORS = ['AND', 'OR'] as const;
export type LogicOperator = typeof LOGIC_OPERATORS[number];

export const ROUTING_TYPES = ['sequential', 'parallel', 'line_split'] as const;
export type RoutingType = typeof ROUTING_TYPES[number];

export const MATCHING_MODELS = ['2_way_match', '3_way_match', '4_way_match', 'contract_compliance'] as const;
export type MatchingModel = typeof MATCHING_MODELS[number];

export const FREIGHT_LOGIC_OPTIONS = ['strict_match', 'fixed_cap', 'po_header_buffer'] as const;
export type FreightLogic = typeof FREIGHT_LOGIC_OPTIONS[number];

export const TIMEOUT_ACTIONS = ['raise_exception', 'email_warehouse_mgr'] as const;
export type TimeoutAction = typeof TIMEOUT_ACTIONS[number];

export const AUTONOMY_LEVELS = ['rules-only', 'ai-assisted', 'ai-agents'] as const;
export type AutonomyLevel = typeof AUTONOMY_LEVELS[number];

export const TIMEOUT_POLICY_ACTIONS = ['escalate', 'auto_approve', 'reject'] as const;
export type TimeoutPolicyAction = typeof TIMEOUT_POLICY_ACTIONS[number];

export const FIELD_DATA_TYPES = ['text', 'number', 'date', 'select', 'multiselect', 'currency', 'textarea'] as const;
export type FieldDataType = typeof FIELD_DATA_TYPES[number];

export const TEXT_VALIDATION_TYPES = ['none', 'numeric', 'alphanumeric', 'email', 'regex'] as const;
export type TextValidationType = typeof TEXT_VALIDATION_TYPES[number];

export const DATE_CONSTRAINTS = ['any', 'past', 'future'] as const;
export type DateConstraint = typeof DATE_CONSTRAINTS[number];

export const ROLE_TYPES = ['user_role', 'hierarchy_relative', 'specific_user', 'user_group', 'ap_specialist', 'ap_manager'] as const;
export type RoleType = typeof ROLE_TYPES[number];

export const LINE_SPLIT_GROUP_BY = ['cost_center', 'project_code', 'gl_account', 'department', 'item_category'] as const;
export type LineSplitGroupBy = typeof LINE_SPLIT_GROUP_BY[number];

export const LINE_SPLIT_ROUTE_TO = ['dynamic_owner', 'specific_user', 'specific_role'] as const;
export type LineSplitRouteTo = typeof LINE_SPLIT_ROUTE_TO[number];

export const LINE_SPLIT_FALLBACK = ['ap_manager', 'auto_reject'] as const;
export type LineSplitFallback = typeof LINE_SPLIT_FALLBACK[number];

export const HEADER_CHARGES_APPROVAL = ['largest_line_owner', 'separate_approval'] as const;
export type HeaderChargesApproval = typeof HEADER_CHARGES_APPROVAL[number];

export const LINE_SPLIT_POST_ACTION = ['mark_approved', 'header_approver'] as const;
export type LineSplitPostAction = typeof LINE_SPLIT_POST_ACTION[number];

export const APPROVAL_STRATEGIES = ['custom', 'financial_policy'] as const;
export type ApprovalStrategy = typeof APPROVAL_STRATEGIES[number];

// =============================================================================
// 1. FIELD SETTINGS SCHEMA
// =============================================================================

export interface IFieldConfig {
  _id: Types.ObjectId;
  fieldName: string;                    // System identifier (snake_case, e.g., "invoice_number")
  displayName: string;                  // UI label (e.g., "Invoice Number")
  fieldCategory: 'header' | 'line';     // Header field or line item field
  dataType: FieldDataType;
  isRequired: boolean;
  isHidden: boolean;
  isSystemField: boolean;               // System fields cannot be deleted
  aiExtractable: boolean;               // Can AI extract this from document
  helpText: string | null;
  customValidationRegex: string | null; // Optional regex pattern for validation
  textValidation: TextValidationType;
  maxLength: number | null;
  dateConstraint: DateConstraint | null;
  dateFormat: string | null;            // e.g., "MM/DD/YYYY"
  dropdownOptions: string[];            // For select/multiselect types
  defaultValue: string | null;
  sortOrder: number;                    // Display order in UI
  entityScope: {
    type: 'global' | 'specific';
    companyCodes: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

export type IFieldConfigInsert = Omit<IFieldConfig, '_id' | 'createdAt' | 'updatedAt'>;

const FieldConfigSchema = new Schema<IFieldConfig>({
  fieldName: { type: String, required: true, index: true },
  displayName: { type: String, required: true },
  fieldCategory: { type: String, enum: ['header', 'line'], required: true },
  dataType: { type: String, enum: FIELD_DATA_TYPES, required: true },
  isRequired: { type: Boolean, default: false },
  isHidden: { type: Boolean, default: false },
  isSystemField: { type: Boolean, default: false },
  aiExtractable: { type: Boolean, default: false },
  helpText: { type: String, default: null },
  customValidationRegex: { type: String, default: null },
  textValidation: { type: String, enum: TEXT_VALIDATION_TYPES, default: 'none' },
  maxLength: { type: Number, default: 255 },
  dateConstraint: { type: String, enum: DATE_CONSTRAINTS, default: null },
  dateFormat: { type: String, default: 'MM/DD/YYYY' },
  dropdownOptions: [{ type: String }],
  defaultValue: { type: String, default: null },
  sortOrder: { type: Number, default: 0 },
  entityScope: {
    type: { type: String, enum: ['global', 'specific'], default: 'global' },
    companyCodes: [{ type: String }]
  }
}, { timestamps: true });

FieldConfigSchema.index({ fieldCategory: 1, sortOrder: 1 });
FieldConfigSchema.index({ 'entityScope.companyCodes': 1 });

export const FieldConfig = mongoose.model<IFieldConfig>('FieldConfig', FieldConfigSchema);

// =============================================================================
// 2. GLOBAL SETTINGS SCHEMA
// =============================================================================

export interface IDoaTier {
  id: string;
  tierName: string;                     // e.g., "Manager", "Director", "CFO"
  minAmount: number;
  maxAmount: number | null;             // null = unlimited
  requiredRoles: string[];              // Role names that can approve
  requireDualSignature: boolean;
}

export interface IExceptionRoute {
  id: string;
  exceptionType: string;                // e.g., "price_variance", "tax", "missing_grn"
  ownerRole: string;                    // Who receives the exception
}

export interface IEntityOverride {
  id: string;
  entityCode: string;                   // Company code
  entityName: string;
  country: string;
  overrides: {
    baseCurrency?: string;
    timezone?: string;
    dateFormat?: string;
  };
}

export interface ITaxCodeDefault {
  id: string;
  vendorCountry: string;
  shipToCountry: string;
  cityProvince: string;
  taxCode: string;
  taxRate: string;                      // e.g., "13%"
}

export interface IGlobalSettings {
  _id: Types.ObjectId;
  tenantId: string;

  // General & AI Configuration
  generalSettings: {
    baseCurrency: string;
    timezone: string;
    dateFormat: string;
    fiscalYearStart: number;            // Month 1-12
  };

  aiConfig: {
    autonomyLevel: AutonomyLevel;
    confidenceThreshold: number;        // 0-100 percentage
    enableSmartExtraction: boolean;
    enableDuplicateDetection: boolean;
    duplicateWindowDays: number;
  };

  // Financial Authority Tiers (Delegation of Authority)
  financialAuthorityTiers: IDoaTier[];

  // Approval Governance
  approvalGovernance: {
    blockSelfApproval: boolean;
    approvalTimeoutDays: number;
    actionOnTimeout: TimeoutPolicyAction;
    requireApprovalComment: boolean;
    allowDelegation: boolean;
    maxDelegationDays: number;
  };

  // Restart Approval Policy
  restartPolicy: {
    amountIncreaseThreshold: number;    // Percentage (e.g., 10 = 10%)
    restartOnGlModified: boolean;
    restartOnSupplierModified: boolean;
    restartOnCostCenterModified: boolean;
  };

  // Exception Routing Defaults
  exceptionRoutes: IExceptionRoute[];

  // Entity-Level Overrides
  entityOverrides: IEntityOverride[];

  // Tax Code Defaults (by country matrix)
  taxCodeDefaults: ITaxCodeDefault[];

  // Posting Controls
  postingControls: {
    allowBackPosting: boolean;
    backPostingWindowDays: number;
    closedPeriodAction: 'block' | 'auto_move' | 'warn';
  };

  // Operational KPIs & Targets
  operationalKpis: {
    portalAdoptionTarget: number;       // 0-100 percentage
    onboardingCriticalThreshold: number; // Days
    touchlessRateTarget: number;        // 0-100 percentage
    processingTimeTarget: number;       // Hours
    exceptionResolutionTarget: number;  // Hours
  };

  updatedBy: Types.ObjectId;
  updatedAt: Date;
}

export type IGlobalSettingsUpdate = Partial<Omit<IGlobalSettings, '_id' | 'tenantId'>>;

const GlobalSettingsSchema = new Schema<IGlobalSettings>({
  tenantId: { type: String, required: true, unique: true },

  generalSettings: {
    baseCurrency: { type: String, default: 'USD' },
    timezone: { type: String, default: 'UTC' },
    dateFormat: { type: String, default: 'MM/DD/YYYY' },
    fiscalYearStart: { type: Number, default: 1, min: 1, max: 12 }
  },

  aiConfig: {
    autonomyLevel: { type: String, enum: AUTONOMY_LEVELS, default: 'ai-assisted' },
    confidenceThreshold: { type: Number, default: 85, min: 0, max: 100 },
    enableSmartExtraction: { type: Boolean, default: true },
    enableDuplicateDetection: { type: Boolean, default: true },
    duplicateWindowDays: { type: Number, default: 90 }
  },

  financialAuthorityTiers: [{
    id: { type: String, required: true },
    tierName: { type: String, required: true },
    minAmount: { type: Number, required: true },
    maxAmount: { type: Number, default: null },
    requiredRoles: [{ type: String }],
    requireDualSignature: { type: Boolean, default: false }
  }],

  approvalGovernance: {
    blockSelfApproval: { type: Boolean, default: true },
    approvalTimeoutDays: { type: Number, default: 5 },
    actionOnTimeout: { type: String, enum: TIMEOUT_POLICY_ACTIONS, default: 'escalate' },
    requireApprovalComment: { type: Boolean, default: false },
    allowDelegation: { type: Boolean, default: true },
    maxDelegationDays: { type: Number, default: 30 }
  },

  restartPolicy: {
    amountIncreaseThreshold: { type: Number, default: 10 },
    restartOnGlModified: { type: Boolean, default: true },
    restartOnSupplierModified: { type: Boolean, default: true },
    restartOnCostCenterModified: { type: Boolean, default: false }
  },

  exceptionRoutes: [{
    id: String,
    exceptionType: String,
    ownerRole: String
  }],

  entityOverrides: [{
    id: String,
    entityCode: String,
    entityName: String,
    country: String,
    overrides: {
      baseCurrency: String,
      timezone: String,
      dateFormat: String
    }
  }],

  taxCodeDefaults: [{
    id: String,
    vendorCountry: String,
    shipToCountry: String,
    cityProvince: String,
    taxCode: String,
    taxRate: String
  }],

  postingControls: {
    allowBackPosting: { type: Boolean, default: true },
    backPostingWindowDays: { type: Number, default: 5 },
    closedPeriodAction: { type: String, enum: ['block', 'auto_move', 'warn'], default: 'auto_move' }
  },

  operationalKpis: {
    portalAdoptionTarget: { type: Number, default: 50 },
    onboardingCriticalThreshold: { type: Number, default: 14 },
    touchlessRateTarget: { type: Number, default: 70 },
    processingTimeTarget: { type: Number, default: 24 },
    exceptionResolutionTarget: { type: Number, default: 48 }
  },

  updatedBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: { updatedAt: true, createdAt: false } });

export const GlobalSettings = mongoose.model<IGlobalSettings>('GlobalSettings', GlobalSettingsSchema);

// =============================================================================
// 3. BUSINESS RULE SCHEMA
// =============================================================================

export interface ICondition {
  id: string;
  field: string;                        // Field name to evaluate
  operator: string;                     // equals, gt, lt, contains, etc.
  value: string;                        // Value to compare against
}

export interface IConditionGroup {
  id: string;
  combinator: LogicOperator;            // AND / OR
  conditions: ICondition[];
  groups: IConditionGroup[];            // Nested groups for complex logic
}

export interface IRuleAction {
  id: string;
  type: string;                         // Action type (approve, route, assign_gl, etc.)
  value: string;                        // Action value
  roleType?: RoleType;                  // For routing actions
  roleValue?: string;                   // Specific role/user
  auditComment?: string;                // For auto-approve/force-match actions
  approvalNote?: string;                // Note added to approval
  targetField?: string;                 // For coding actions (e.g., gl_account)
}

export interface IMatchingConfig {
  model: MatchingModel;
  contractSource: string | null;
  aiFeatures: {
    uomConversion: boolean;
    fuzzyMatch: boolean;
    fuzzyConfidence: number;            // 0-100
  };
  tolerances: {
    priceAmount: string;                // Dollar amount
    pricePercent: string;               // Percentage
    quantityPercent: string;
    excludeFreightTax: boolean;
    taxAmount: string;
    freightLogic: FreightLogic;
    freightCap: string;
  };
  smartWait: {
    enabled: boolean;
    pollingDays: string;
    timeoutAction: TimeoutAction;
  };
}

export interface ILineSplitConfig {
  groupBy: LineSplitGroupBy;
  routeTo: LineSplitRouteTo;
  routeToValue: string;
  fallback: LineSplitFallback;
  headerChargesApproval: HeaderChargesApproval;
  postAction: LineSplitPostAction;
  headerApproverStrategy: ApprovalStrategy;
  signoffSteps: {
    id: string;
    roleType: RoleType;
    roleValue: string;
  }[];
}

export interface IEntityScope {
  type: 'global' | 'specific';
  companyCodes: string[];
  erpSystems: string[];
}

export interface IBusinessRule {
  _id: Types.ObjectId;
  name: string;
  description: string;
  ruleType: RuleType;
  phase: number;                        // 1-6 based on ruleType
  priority: number;                     // Execution order (lower = higher priority)
  conditionGroups: IConditionGroup;
  actions: IRuleAction[];
  isActive: boolean;
  isSystemRule: boolean;                // System rules cannot be deleted
  aiGenerated: boolean;
  stopProcessing: boolean;              // Stop phase processing if matched
  routingType: RoutingType | null;
  approvalStrategy: ApprovalStrategy | null;
  matchingConfig: IMatchingConfig | null;
  lineSplitConfig: ILineSplitConfig | null;
  scope: IEntityScope;
  conditionSummary: string;             // Human-readable summary
  metricsCount: number;                 // Invoices processed by this rule
  lastTriggeredAt: Date | null;
  createdBy: Types.ObjectId;
  updatedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IBusinessRuleInsert = Omit<IBusinessRule, '_id' | 'createdAt' | 'updatedAt' | 'metricsCount' | 'lastTriggeredAt'>;
export type IBusinessRuleUpdate = Partial<Omit<IBusinessRule, '_id' | 'createdAt'>>;

const BusinessRuleSchema = new Schema<IBusinessRule>({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  ruleType: { type: String, enum: RULE_TYPES, required: true },
  phase: { 
    type: Number, 
    required: true,
    min: 1, 
    max: 6,
    validate: {
      validator: function(v: number) {
        const phaseMap: Record<RuleType, number> = {
          validation: 1,
          matching: 2,
          coding_allocation: 3,
          exception: 4,
          auto_approval: 5,
          routing: 6
        };
        return v === phaseMap[this.ruleType as RuleType];
      },
      message: 'Phase must match rule type'
    }
  },
  priority: { type: Number, default: 100, index: true },
  conditionGroups: { type: Schema.Types.Mixed, required: true },
  actions: [{ type: Schema.Types.Mixed }],
  isActive: { type: Boolean, default: true, index: true },
  isSystemRule: { type: Boolean, default: false },
  aiGenerated: { type: Boolean, default: false },
  stopProcessing: { type: Boolean, default: false },
  routingType: { type: String, enum: [...ROUTING_TYPES, null], default: null },
  approvalStrategy: { type: String, enum: [...APPROVAL_STRATEGIES, null], default: null },
  matchingConfig: { type: Schema.Types.Mixed, default: null },
  lineSplitConfig: { type: Schema.Types.Mixed, default: null },
  scope: {
    type: { type: String, enum: ['global', 'specific'], default: 'global' },
    companyCodes: [{ type: String }],
    erpSystems: [{ type: String }]
  },
  conditionSummary: { type: String, default: '' },
  metricsCount: { type: Number, default: 0 },
  lastTriggeredAt: { type: Date, default: null },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

BusinessRuleSchema.index({ ruleType: 1, priority: 1 });
BusinessRuleSchema.index({ phase: 1, priority: 1, isActive: 1 });
BusinessRuleSchema.index({ 'scope.companyCodes': 1 });

BusinessRuleSchema.pre('save', function(next) {
  const phaseMap: Record<RuleType, number> = {
    validation: 1,
    matching: 2,
    coding_allocation: 3,
    exception: 4,
    auto_approval: 5,
    routing: 6
  };
  this.phase = phaseMap[this.ruleType];
  next();
});

export const BusinessRule = mongoose.model<IBusinessRule>('BusinessRule', BusinessRuleSchema);

// =============================================================================
// HELPER: PHASE CONFIGURATION
// =============================================================================

export const PHASE_CONFIG = {
  1: { 
    name: 'Data Quality',
    ruleType: 'validation' as RuleType,
    flowDefault: 'continue',    // Run all matching rules
    description: 'Validate input data, formats, requirements'
  },
  2: { 
    name: 'Matching',
    ruleType: 'matching' as RuleType,
    flowDefault: 'stop',        // First match wins
    description: 'Match invoice to PO/GRN/Contract'
  },
  3: { 
    name: 'Coding & Allocation',
    ruleType: 'coding_allocation' as RuleType,
    flowDefault: 'continue',
    description: 'Assign GL accounts, cost centers, projects'
  },
  4: { 
    name: 'Exception',
    ruleType: 'exception' as RuleType,
    flowDefault: 'continue',
    description: 'Identify variances, create exceptions'
  },
  5: { 
    name: 'Auto-Approval',
    ruleType: 'auto_approval' as RuleType,
    flowDefault: 'stop',        // First match approves
    description: 'Approve invoices meeting criteria'
  },
  6: { 
    name: 'Approval Routing',
    ruleType: 'routing' as RuleType,
    flowDefault: 'continue',
    description: 'Route to approvers/workflows'
  }
} as const;
