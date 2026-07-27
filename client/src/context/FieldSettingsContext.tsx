import { createContext, useContext, useState, type ReactNode } from "react";

// ─── Types (shared with FieldSettings and InvoiceDetail) ──────────────────────

export type RequirementType =
  | "system-required" | "always-required" | "conditionally-required" | "optional";

export type CustomFieldType =
  | "text" | "textarea" | "number" | "date" | "currency" | "boolean" | "select" | "multiselect";

export type CustomFieldObject = "header" | "line" | "tax" | "other_charges";

export interface FieldConfig {
  requirementType: RequirementType;
  visibilityInvoiceDetail: boolean;
  visibilityApproverView: boolean;
}

export type FieldConfigMap = Record<string, FieldConfig>;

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
  isActive: boolean;
}

// ─── Default seeded custom fields ─────────────────────────────────────────────

const SEEDED_CUSTOM_FIELDS: CustomField[] = [
  {
    id: "seed_cf_1",
    name: "project_code",
    label: "Project Code",
    fieldType: "select",
    object: "header",
    applicableDocumentTypes: ["po_invoice", "non_po_invoice"],
    requirementType: "optional",
    visibilityInvoiceDetail: true,
    visibilityApproverView: false,
    dropdownOptions: ["PROJ-Alpha", "PROJ-Beta", "PROJ-Gamma", "PROJ-Delta"],
    isActive: true,
    helpText: "Internal project code for cost allocation.",
  },
  {
    id: "seed_cf_2",
    name: "department",
    label: "Department",
    fieldType: "text",
    object: "header",
    applicableDocumentTypes: ["po_invoice", "non_po_invoice"],
    requirementType: "optional",
    visibilityInvoiceDetail: true,
    visibilityApproverView: false,
    maxLength: 100,
    isActive: true,
    helpText: "Requesting department name.",
  },
  {
    id: "seed_cf_3",
    name: "line_notes",
    label: "Line Notes",
    fieldType: "textarea",
    object: "line",
    applicableDocumentTypes: ["po_invoice", "non_po_invoice"],
    requirementType: "optional",
    visibilityInvoiceDetail: true,
    visibilityApproverView: false,
    maxLength: 500,
    isActive: true,
    helpText: "Internal notes for this line item.",
  },
];

// ─── Storage helpers ───────────────────────────────────────────────────────────

const STORAGE_KEY_FIELD_CONFIGS = "alevate_field_configs_v1";
const STORAGE_KEY_CUSTOM_FIELDS = "alevate_custom_fields_v1";

function readStoredFieldConfigs(): FieldConfigMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FIELD_CONFIGS);
    if (raw) return JSON.parse(raw) as FieldConfigMap;
  } catch {}
  return {};
}

function readStoredCustomFields(): CustomField[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_FIELDS);
    if (raw) {
      const parsed = JSON.parse(raw) as CustomField[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  // First run: return seeded fields
  return SEEDED_CUSTOM_FIELDS;
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface FieldSettingsContextValue {
  /** The last-saved field config map (used by InvoiceDetail for visibility). */
  savedFieldConfigs: FieldConfigMap;
  setSavedFieldConfigs: (configs: FieldConfigMap) => void;
  /** All custom fields (active + inactive). */
  customFields: CustomField[];
  setCustomFields: (fields: CustomField[] | ((prev: CustomField[]) => CustomField[])) => void;
}

const FieldSettingsContext = createContext<FieldSettingsContextValue | null>(null);

export function FieldSettingsProvider({ children }: { children: ReactNode }) {
  const [savedFieldConfigs, setSavedFieldConfigsState] = useState<FieldConfigMap>(readStoredFieldConfigs);
  const [customFields, setCustomFieldsState] = useState<CustomField[]>(readStoredCustomFields);

  const setSavedFieldConfigs = (configs: FieldConfigMap) => {
    setSavedFieldConfigsState(configs);
    try { localStorage.setItem(STORAGE_KEY_FIELD_CONFIGS, JSON.stringify(configs)); } catch {}
  };

  const setCustomFields = (fields: CustomField[] | ((prev: CustomField[]) => CustomField[])) => {
    setCustomFieldsState(prev => {
      const next = typeof fields === "function" ? fields(prev) : fields;
      try { localStorage.setItem(STORAGE_KEY_CUSTOM_FIELDS, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  return (
    <FieldSettingsContext.Provider value={{ savedFieldConfigs, setSavedFieldConfigs, customFields, setCustomFields }}>
      {children}
    </FieldSettingsContext.Provider>
  );
}

export function useFieldSettings(): FieldSettingsContextValue {
  const ctx = useContext(FieldSettingsContext);
  if (!ctx) throw new Error("useFieldSettings must be used within FieldSettingsProvider");
  return ctx;
}
