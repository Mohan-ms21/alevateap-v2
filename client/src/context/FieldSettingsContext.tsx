import {
  createContext,
  useContext,
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";
import { type RuleCategory } from "@/types/settings";

// ─── Types ────────────────────────────────────────────────────────────────────

export type RequirementType =
  | "system-required"
  | "always-required"
  | "conditionally-required"
  | "optional";

export type SystemFieldType =
  | "text" | "textarea" | "number" | "date" | "currency" | "boolean"
  | "select" | "multiselect"
  | "lookup" | "user-lookup" | "supplier-lookup" | "po-lookup"
  | "tax-code-lookup" | "gl-account-lookup" | "cost-center-lookup"
  | "wbs-lookup" | "system-generated";

export type CustomFieldType =
  | "text" | "textarea" | "number" | "date" | "currency" | "boolean"
  | "select" | "multiselect";

export type CustomFieldObject = "header" | "line" | "tax" | "other_charges";

export interface SystemField {
  id: string;
  name: string;
  label: string;
  fieldType: SystemFieldType;
  defaultRequirement: RequirementType;
  defaultVisibilityInvoiceDetail: boolean;
  defaultVisibilityApproverView: boolean;
  maxLength?: number;
  helpText?: string;
  isEditable: boolean;
  isSensitive?: boolean;
  lookupSource?: string;
  canEditRequirement: boolean;
  canEditVisibility: boolean;
  conditionalNote?: string;
}

export interface CustomField {
  id: string;
  name: string;
  label: string;
  fieldType: CustomFieldType;
  object: CustomFieldObject;
  applicableDocumentTypes: string[];
  requirementType: RequirementType;
  visibilityInvoiceDetail: boolean;
  visibilityApproverView: boolean;
  maxLength?: number;
  decimalPlaces?: number;
  helpText?: string;
  dropdownOptions?: string[];
  availableRuleTypes?: RuleCategory[];
  isActive: boolean;
}

export interface FieldConfig {
  requirementType: RequirementType;
  visibilityInvoiceDetail: boolean;
  visibilityApproverView: boolean;
}

export type FieldConfigMap = Record<string, FieldConfig>;

// ─── Field Data ───────────────────────────────────────────────────────────────

export const HEADER_SYSTEM_FIELDS: SystemField[] = [
  { id: "h1", name: "source", label: "Source", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: false, canEditRequirement: false, canEditVisibility: false },
  { id: "h2", name: "document_type", label: "Document Type", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false },
  { id: "h3", name: "invoice_number", label: "Invoice Number", fieldType: "text", maxLength: 50, defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false },
  { id: "h4", name: "credit_note_number", label: "Credit Note Number", fieldType: "text", maxLength: 50, defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, conditionalNote: "Required when Document Type = Credit Note" },
  { id: "h5", name: "credit_reason", label: "Credit Reason", fieldType: "text", maxLength: 255, defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, conditionalNote: "Required when Document Type = Credit Note" },
  { id: "h6", name: "supplier_name", label: "Supplier Name", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false },
  { id: "h7", name: "supplier_id", label: "Supplier ID", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: false, canEditRequirement: false, canEditVisibility: true },
  { id: "h8", name: "invoice_date", label: "Invoice Date", fieldType: "date", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false },
  { id: "h9", name: "received_date", label: "Received Date", fieldType: "date", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: false, canEditRequirement: false, canEditVisibility: true },
  { id: "h10", name: "posting_date", label: "Posting Date", fieldType: "date", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "h11", name: "due_date", label: "Due Date", fieldType: "date", defaultRequirement: "always-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: false },
  { id: "h12", name: "currency", label: "Currency", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false },
  { id: "h13", name: "total_net_amount", label: "Total Net Amount", fieldType: "number", maxLength: 15, defaultRequirement: "always-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: false },
  { id: "h14", name: "tax_amount", label: "Tax Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "h15", name: "total_gross_amount", label: "Total Gross Amount", fieldType: "number", maxLength: 15, defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false },
  { id: "h16", name: "po_number", label: "PO Number", fieldType: "multiselect", defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, conditionalNote: "Required when Document Type = PO Invoice" },
  { id: "h17", name: "contract_reference", label: "Contract Reference", fieldType: "text", maxLength: 100, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "h18", name: "payment_terms", label: "Payment Terms", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "h19", name: "payment_method", label: "Payment Method", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "h20", name: "current_assignee", label: "Current Assignee", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: false, canEditVisibility: true },
  { id: "h21", name: "supplier_tax_registration_number", label: "Supplier Tax Registration Number", fieldType: "select", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "h22", name: "iban", label: "IBAN", fieldType: "select", maxLength: 34, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: false, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, isSensitive: true },
  { id: "h23", name: "delivery_note", label: "Delivery Note", fieldType: "text", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "h24", name: "erp_document_number", label: "ERP Document Number", fieldType: "text", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: false, canEditRequirement: false, canEditVisibility: true },
  { id: "h25", name: "entity", label: "Entity", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: false, canEditRequirement: false, canEditVisibility: false },
  { id: "h26", name: "erp_system", label: "ERP System", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: false, canEditRequirement: false, canEditVisibility: true },
  { id: "h27", name: "buyer", label: "Buyer", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "h28", name: "requester", label: "Requester", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "h29", name: "payment_block", label: "Payment Block", fieldType: "boolean", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: false, canEditRequirement: false, canEditVisibility: true },
  { id: "h30", name: "exception_status", label: "Exception Status", fieldType: "text", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: false, canEditRequirement: false, canEditVisibility: true },
  { id: "h31", name: "processing_status", label: "Processing Status", fieldType: "text", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: false, canEditRequirement: false, canEditVisibility: false },
  { id: "h32", name: "route_code", label: "Route Code", fieldType: "select", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, conditionalNote: "Conditionally Required when route-based invoice workflows are enabled" },
  { id: "h33", name: "express_invoice", label: "Express Invoice", fieldType: "boolean", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
];

export const LINE_SYSTEM_FIELDS: SystemField[] = [
  { id: "l1", name: "line_number", label: "Line Number", fieldType: "number", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: false, canEditRequirement: false, canEditVisibility: false },
  { id: "l2", name: "line_type", label: "Line Type", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false },
  { id: "l3", name: "description", label: "Description", fieldType: "text", maxLength: 500, defaultRequirement: "always-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: false },
  { id: "l4", name: "quantity", label: "Quantity", fieldType: "number", maxLength: 15, defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, conditionalNote: "Required for goods/material line types" },
  { id: "l5", name: "uom", label: "UOM", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "l6", name: "unit_price", label: "Unit Price", fieldType: "number", maxLength: 15, defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: false, conditionalNote: "Required when Quantity is populated" },
  { id: "l7", name: "line_net_amount", label: "Line Net Amount", fieldType: "number", maxLength: 15, defaultRequirement: "always-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: false },
  { id: "l8", name: "line_tax_amount", label: "Line Tax Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "l9", name: "line_gross_amount", label: "Line Gross Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "l10", name: "tax_code", label: "Tax Code", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "l11", name: "gl_account", label: "GL Account", fieldType: "select", defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, conditionalNote: "Required for non-PO/coded lines" },
  { id: "l12", name: "cost_center", label: "Cost Center", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "l13", name: "profit_center", label: "Profit Center", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "l14", name: "wbs_project_code", label: "WBS / Project Code", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "l15", name: "internal_order", label: "Internal Order", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "l16", name: "po_number", label: "PO Number", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "l17", name: "po_line_number", label: "PO Line Number", fieldType: "number", maxLength: 10, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "l18", name: "goods_receipt_number", label: "Goods Receipt Number", fieldType: "text", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "l19", name: "delivery_note", label: "Delivery Note", fieldType: "text", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "l20", name: "material_number", label: "Material Number", fieldType: "select", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "l21", name: "supplier_part_number", label: "Supplier Part Number", fieldType: "text", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "l22", name: "match_status", label: "Match Status", fieldType: "text", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: false, canEditRequirement: false, canEditVisibility: true },
  { id: "l23", name: "variance_type", label: "Variance Type", fieldType: "text", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: false, canEditRequirement: false, canEditVisibility: true },
  { id: "l24", name: "variance_amount", label: "Variance Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: false, canEditRequirement: false, canEditVisibility: true },
  { id: "l25", name: "allocation_percentage", label: "Allocation Percentage", fieldType: "number", maxLength: 6, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "l26", name: "allocation_amount", label: "Allocation Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
];

export const TAX_SYSTEM_FIELDS: SystemField[] = [
  { id: "t1", name: "supplier_tax_registration_number", label: "Supplier Tax Registration Number", fieldType: "select", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "t2", name: "buyer_tax_registration_number", label: "Buyer Tax Registration Number", fieldType: "select", maxLength: 50, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "t3", name: "tax_country", label: "Tax Country", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "t4", name: "tax_jurisdiction", label: "Tax Jurisdiction", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, conditionalNote: "Conditionally Required when ERP/tax configuration requires jurisdiction-level tax handling" },
  { id: "t5", name: "tax_code", label: "Tax Code", fieldType: "select", defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true, conditionalNote: "Required when tax is applicable" },
  { id: "t6", name: "tax_rate", label: "Tax Rate", fieldType: "number", maxLength: 6, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "t7", name: "tax_base_amount", label: "Tax Base Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "t8", name: "tax_amount", label: "Tax Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "t9", name: "tax_determination_date", label: "Tax Determination Date", fieldType: "date", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "t10", name: "reverse_charge", label: "Reverse Charge", fieldType: "boolean", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, conditionalNote: "Conditionally Required when tax code or local tax configuration requires it" },
  { id: "t11", name: "withholding_tax_applicable", label: "Withholding Tax Applicable", fieldType: "boolean", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "t12", name: "withholding_tax_type", label: "Withholding Tax Type", fieldType: "select", defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, conditionalNote: "Required when Withholding Tax Applicable = Yes" },
  { id: "t13", name: "withholding_tax_code", label: "Withholding Tax Code", fieldType: "select", defaultRequirement: "conditionally-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true, conditionalNote: "Required when Withholding Tax Applicable = Yes" },
  { id: "t14", name: "withholding_tax_base_amount", label: "WHT Base Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "t15", name: "withholding_tax_amount", label: "WHT Amount", fieldType: "number", maxLength: 15, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
];

export const OTHER_CHARGES_SYSTEM_FIELDS: SystemField[] = [
  { id: "oc1", name: "other_charge_type", label: "Charge Type", fieldType: "select", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false },
  { id: "oc2", name: "other_charge_description", label: "Description", fieldType: "text", maxLength: 255, defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "oc3", name: "other_charge_amount", label: "Amount", fieldType: "number", defaultRequirement: "system-required", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: false, canEditVisibility: false },
  { id: "oc4", name: "other_charge_currency", label: "Currency", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "oc5", name: "other_charge_tax_code", label: "Tax Code", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: true, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "oc6", name: "other_charge_gl_account", label: "GL Account", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
  { id: "oc7", name: "other_charge_cost_center", label: "Cost Center", fieldType: "select", defaultRequirement: "optional", defaultVisibilityInvoiceDetail: true, defaultVisibilityApproverView: false, isEditable: true, canEditRequirement: true, canEditVisibility: true },
];

export const ALL_SYSTEM_FIELDS: SystemField[] = [
  ...HEADER_SYSTEM_FIELDS,
  ...LINE_SYSTEM_FIELDS,
  ...TAX_SYSTEM_FIELDS,
  ...OTHER_CHARGES_SYSTEM_FIELDS,
];

export const DOCUMENT_TYPES = [
  { value: "po_invoice", label: "PO Invoice" },
  { value: "non_po_invoice", label: "Non-PO Invoice" },
  { value: "down_payment", label: "Down Payment" },
  { value: "recurring_invoice", label: "Recurring Invoice" },
  { value: "credit_note", label: "Credit Note" },
  { value: "debit_note", label: "Debit Note" },
] as const;

export const ALL_DOC_TYPES = DOCUMENT_TYPES.map(d => d.value);

// ─── Helpers ──────────────────────────────────────────────────────────────────

export const fieldSupportsConditionalRequirement = (field: SystemField): boolean =>
  field.canEditRequirement && !!field.conditionalNote;

export const initConfigsWithAutoConvert = (fields: SystemField[]): FieldConfigMap => {
  const configs: FieldConfigMap = Object.fromEntries(
    fields.map(f => [
      f.id,
      {
        requirementType: f.defaultRequirement,
        visibilityInvoiceDetail: f.defaultVisibilityInvoiceDetail,
        visibilityApproverView: f.defaultVisibilityApproverView,
      },
    ])
  );
  for (const f of fields) {
    if (
      configs[f.id]?.requirementType === "conditionally-required" &&
      !fieldSupportsConditionalRequirement(f)
    ) {
      configs[f.id] = { ...configs[f.id], requirementType: "optional" };
    }
  }
  return configs;
};

// ─── Pre-seeded custom fields ─────────────────────────────────────────────────

const SEED_CUSTOM_FIELDS: CustomField[] = [
  {
    id: "cf_seed_project_code",
    name: "project_code",
    label: "Project Code",
    fieldType: "select",
    object: "header",
    applicableDocumentTypes: [...ALL_DOC_TYPES],
    requirementType: "optional",
    visibilityInvoiceDetail: true,
    visibilityApproverView: false,
    dropdownOptions: ["P-1001 — Digital Transformation", "P-1002 — Infrastructure", "P-1003 — Marketing", "P-1004 — R&D"],
    isActive: true,
  },
  {
    id: "cf_seed_department",
    name: "department",
    label: "Department",
    fieldType: "text",
    object: "header",
    applicableDocumentTypes: [...ALL_DOC_TYPES],
    requirementType: "optional",
    visibilityInvoiceDetail: true,
    visibilityApproverView: false,
    maxLength: 100,
    isActive: true,
  },
  {
    id: "cf_seed_line_notes",
    name: "line_notes",
    label: "Line Notes",
    fieldType: "textarea",
    object: "line",
    applicableDocumentTypes: [...ALL_DOC_TYPES],
    requirementType: "optional",
    visibilityInvoiceDetail: true,
    visibilityApproverView: false,
    maxLength: 500,
    isActive: true,
  },
];

// ─── Storage ──────────────────────────────────────────────────────────────────

const STORAGE_KEY_SAVED_CONFIGS = "alevate_field_saved_configs";
const STORAGE_KEY_CUSTOM_FIELDS = "alevate_field_custom_fields";

function readStoredSavedConfigs(): FieldConfigMap | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SAVED_CONFIGS);
    if (raw) return JSON.parse(raw) as FieldConfigMap;
  } catch {}
  return null;
}

function readStoredCustomFields(): CustomField[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_FIELDS);
    if (raw) return JSON.parse(raw) as CustomField[];
  } catch {}
  return null;
}

function writeStoredSavedConfigs(configs: FieldConfigMap) {
  try {
    localStorage.setItem(STORAGE_KEY_SAVED_CONFIGS, JSON.stringify(configs));
  } catch {}
}

function writeStoredCustomFields(fields: CustomField[]) {
  try {
    localStorage.setItem(STORAGE_KEY_CUSTOM_FIELDS, JSON.stringify(fields));
  } catch {}
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface FieldSettingsContextValue {
  fieldConfigs: FieldConfigMap;
  setFieldConfigs: Dispatch<SetStateAction<FieldConfigMap>>;
  savedFieldConfigs: FieldConfigMap;
  setSavedFieldConfigs: (configs: FieldConfigMap) => void;
  customFields: CustomField[];
  setCustomFields: (fields: CustomField[] | ((prev: CustomField[]) => CustomField[])) => void;
}

const FieldSettingsContext = createContext<FieldSettingsContextValue | null>(null);

export function FieldSettingsProvider({ children }: { children: ReactNode }) {
  const defaultConfigs = initConfigsWithAutoConvert(ALL_SYSTEM_FIELDS);

  const [fieldConfigs, setFieldConfigs] = useState<FieldConfigMap>(() => {
    // Working state always starts from saved state
    return readStoredSavedConfigs() ?? defaultConfigs;
  });

  const [savedFieldConfigs, setSavedFieldConfigsState] = useState<FieldConfigMap>(() => {
    return readStoredSavedConfigs() ?? defaultConfigs;
  });

  const [customFields, setCustomFieldsState] = useState<CustomField[]>(() => {
    return readStoredCustomFields() ?? SEED_CUSTOM_FIELDS;
  });

  const setSavedFieldConfigs = (configs: FieldConfigMap) => {
    setSavedFieldConfigsState(configs);
    writeStoredSavedConfigs(configs);
  };

  const setCustomFields = (
    update: CustomField[] | ((prev: CustomField[]) => CustomField[])
  ) => {
    setCustomFieldsState(prev => {
      const next = typeof update === "function" ? update(prev) : update;
      writeStoredCustomFields(next);
      return next;
    });
  };

  return (
    <FieldSettingsContext.Provider
      value={{
        fieldConfigs,
        setFieldConfigs,
        savedFieldConfigs,
        setSavedFieldConfigs,
        customFields,
        setCustomFields,
      }}
    >
      {children}
    </FieldSettingsContext.Provider>
  );
}

export function useFieldSettings(): FieldSettingsContextValue {
  const ctx = useContext(FieldSettingsContext);
  if (!ctx) throw new Error("useFieldSettings must be used within FieldSettingsProvider");
  return ctx;
}
