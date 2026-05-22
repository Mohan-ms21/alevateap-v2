import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import {
  Building2, Search, RefreshCw, Download, Copy, Check,
  MoreHorizontal, Eye, FileText, ShoppingCart, ChevronLeft,
  Plus, AlertCircle, ChevronRight, GitBranch, Users, Minus,
} from "lucide-react";
import {
  Tooltip, TooltipContent, TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  mockEntities, ENTITY_TYPE_COLORS, ENTITY_STATUS_COLORS, ERP_BADGE_COLORS,
  type Entity, type EntityType, type EntityStatus,
} from "@/data/masterDataMockData";

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Country → { countryCode, currency, flag }                                   */
/* ─────────────────────────────────────────────────────────────────────────── */
const COUNTRY_MAP: Record<string, { code: string; currency: string }> = {
  "Australia": { code: "AU", currency: "AUD" },
  "Brazil": { code: "BR", currency: "BRL" },
  "Canada": { code: "CA", currency: "CAD" },
  "China": { code: "CN", currency: "CNY" },
  "Denmark": { code: "DK", currency: "DKK" },
  "France": { code: "FR", currency: "EUR" },
  "Germany": { code: "DE", currency: "EUR" },
  "India": { code: "IN", currency: "INR" },
  "Ireland": { code: "IE", currency: "EUR" },
  "Italy": { code: "IT", currency: "EUR" },
  "Japan": { code: "JP", currency: "JPY" },
  "Mexico": { code: "MX", currency: "MXN" },
  "Netherlands": { code: "NL", currency: "EUR" },
  "New Zealand": { code: "NZ", currency: "NZD" },
  "Norway": { code: "NO", currency: "NOK" },
  "Poland": { code: "PL", currency: "PLN" },
  "Singapore": { code: "SG", currency: "SGD" },
  "South Africa": { code: "ZA", currency: "ZAR" },
  "South Korea": { code: "KR", currency: "KRW" },
  "Spain": { code: "ES", currency: "EUR" },
  "Sweden": { code: "SE", currency: "SEK" },
  "Switzerland": { code: "CH", currency: "CHF" },
  "United Arab Emirates": { code: "AE", currency: "AED" },
  "United Kingdom": { code: "GB", currency: "GBP" },
  "United States": { code: "US", currency: "USD" },
};

const PAYMENT_METHOD_OPTIONS = ["ACH", "WIRE", "SEPA", "CHECK", "EFT", "BACS", "FASTER_PAYMENTS", "BankTransfer"];

const INDUSTRY_OPTIONS = [
  "Technology", "Manufacturing", "Financial Services", "Healthcare", "Retail",
  "Energy & Utilities", "Logistics & Transport", "Professional Services",
  "Media & Entertainment", "Construction", "Agriculture", "Other",
];

const TAX_ID_TYPES = [
  "EIN", "VAT", "GST/HST", "ABN", "GSTIN", "Steuernummer", "CIF/NIF", "CNPJ", "RFC",
  "TIN", "KVK", "SIRET", "Other",
];

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Small reusable display components                                           */
/* ─────────────────────────────────────────────────────────────────────────── */
function TypePill({ type }: { type: EntityType }) {
  const c = ENTITY_TYPE_COLORS[type];
  if (!c) return <span className="text-sm text-muted-foreground">—</span>;
  return (
    <Badge className="no-default-hover-elevate no-default-active-elevate border-0 font-medium text-xs" style={{ backgroundColor: c.bg, color: c.text }} data-testid={`pill-type-${type.toLowerCase().replace(/\s+/g, "-")}`}>
      {type}
    </Badge>
  );
}

function StatusPill({ status }: { status: EntityStatus }) {
  const c = ENTITY_STATUS_COLORS[status];
  return (
    <Badge className="no-default-hover-elevate no-default-active-elevate border-0 font-medium text-xs" style={{ backgroundColor: c.bg, color: c.text }} data-testid={`pill-status-${status.toLowerCase()}`}>
      {status}
    </Badge>
  );
}

function ERPBadge({ erp }: { erp: string }) {
  const c = ERP_BADGE_COLORS[erp];
  if (!c) return <span className="text-sm">{erp}</span>;
  return (
    <Badge className="no-default-hover-elevate no-default-active-elevate border-0 font-medium text-xs" style={{ backgroundColor: c.bg, color: c.text }} data-testid={`badge-erp-${erp.toLowerCase()}`}>
      {c.label}
    </Badge>
  );
}

function HierarchyCell({ entity, allEntities }: { entity: Entity; allEntities: Entity[] }) {
  const [, navigate] = useLocation();

  const hasParent = !!entity.parentEntityCode;
  const childCount = entity.childEntities.length;
  const isStandalone = !hasParent && childCount === 0;

  const parentEntity = hasParent
    ? allEntities.find(e => e.entityCode === entity.parentEntityCode || e.id === entity.parentEntityCode)
    : null;
  const parentCode = parentEntity ? parentEntity.entityCode : entity.parentEntityCode;
  const parentName = parentEntity
    ? parentEntity.entityName
    : entity.parentEntityName || entity.parentEntityCode;
  const parentErp = parentEntity ? parentEntity.erpSystemId : null;

  // Cross-ERP: parent is on a different ERP than this entity
  const isCrossErp = parentErp !== null && parentErp !== entity.erpSystemId;

  // Ambiguous code: same entity code exists in multiple ERPs across the full list
  const codeIsAmbiguous = parentCode
    ? allEntities.filter(e => e.entityCode === parentCode).length > 1
    : false;

  // Show ERP inline when the code is ambiguous or the relationship spans ERPs
  const showErpInline = isCrossErp || codeIsAmbiguous;

  // ERP dot colors (same palette as ERP_BADGE_COLORS)
  const ERP_DOT: Record<string, string> = {
    SAP: "#0070F3",
    Oracle: "#C74634",
    NetSuite: "#009EDB",
    D365: "#107C10",
    "Business Central": "#2C7BE5",
  };

  if (isStandalone) {
    return (
      <div className="flex items-center gap-1.5" data-testid={`hierarchy-standalone-${entity.id}`}>
        <Minus className="h-3 w-3 text-muted-foreground/50 flex-shrink-0" />
        <span className="text-xs text-muted-foreground/70 italic">Independent</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5" data-testid={`hierarchy-cell-${entity.id}`}>
      {hasParent && (
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground leading-none">
            Reports to
          </span>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border border-[#FA1468]/25 bg-[#FA1468]/5 text-[#FA1468] font-mono text-xs font-semibold leading-none hover-elevate transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  if (parentEntity) navigate(`/master-data/entities/${parentEntity.id}`);
                }}
                data-testid={`link-parent-${entity.id}`}
              >
                {parentCode}
                {showErpInline && parentErp && (
                  <>
                    <span className="text-[#FA1468]/40 font-normal mx-0.5">·</span>
                    <span
                      className="text-[10px] font-semibold not-italic"
                      style={{ color: ERP_DOT[parentErp] ?? "#6B7280" }}
                    >
                      {parentErp}
                    </span>
                  </>
                )}
                <ChevronRight className="h-2.5 w-2.5 opacity-60" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs max-w-[220px] space-y-1">
              <p className="font-semibold">{parentName}</p>
              <div className="flex items-center gap-1.5 text-muted-foreground">
                {parentErp && (
                  <span
                    className="inline-flex items-center gap-1 font-medium"
                    style={{ color: ERP_DOT[parentErp] ?? "#6B7280" }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full inline-block flex-shrink-0"
                      style={{ background: ERP_DOT[parentErp] ?? "#6B7280" }}
                    />
                    {parentErp}
                  </span>
                )}
                {isCrossErp && (
                  <span className="text-amber-600 dark:text-amber-400 font-medium">· Cross-ERP</span>
                )}
              </div>
            </TooltipContent>
          </Tooltip>

          {isCrossErp && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-1 py-0.5 rounded border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 leading-none cursor-default"
                  data-testid={`badge-cross-erp-${entity.id}`}
                >
                  <GitBranch className="h-2.5 w-2.5" />
                  Cross-ERP
                </span>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs max-w-[200px]">
                <p>This entity is on <strong>{entity.erpSystemId}</strong> but reports to a parent on <strong>{parentErp}</strong>. Hierarchy spans two ERP systems.</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      )}

      {childCount > 0 && (
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground leading-none">
            {hasParent ? "Manages" : "Group Root"}
          </span>
          <div
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-medium leading-none"
            data-testid={`badge-children-${entity.id}`}
          >
            <Users className="h-2.5 w-2.5" />
            {childCount} {childCount === 1 ? "sub" : "subs"}
          </div>
        </div>
      )}
    </div>
  );
}

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({ title: `${label || text} copied` });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button onClick={handleCopy} className="text-muted-foreground hover:text-foreground ml-1.5 inline-flex" data-testid={`button-copy-${text}`}>
      {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Form field helper                                                            */
/* ─────────────────────────────────────────────────────────────────────────── */
function FormField({
  label, required, children, error,
}: { label: string; required?: boolean; children: React.ReactNode; error?: string }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
        {label}{required && <span className="text-[#FA1468] ml-0.5">*</span>}
      </Label>
      {children}
      {error && (
        <p className="text-xs text-destructive flex items-center gap-1">
          <AlertCircle className="h-3 w-3" /> {error}
        </p>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Add Entity Dialog                                                            */
/* ─────────────────────────────────────────────────────────────────────────── */
interface AddEntityForm {
  entityCode: string;
  entityName: string;
  legalName: string;
  tradingName: string;
  entityType: EntityType | "";
  status: EntityStatus;
  erpSystemId: "SAP" | "Oracle" | "NetSuite" | "D365" | "Business Central" | "";
  country: string;
  currency: string;
  groupCurrency: string;
  parentEntityCode: string;
  groupName: string;
  companyRegistrationNumber: string;
  industry: string;
  street: string;
  district: string;
  city: string;
  postalCode: string;
  region: string;
  taxIdType: string;
  taxId: string;
  vatRegistrationNumber: string;
  outgoingPaymentAccount: string;
  paymentMethods: string[];
  paymentTerms: string;
}

const EMPTY_FORM: AddEntityForm = {
  entityCode: "",
  entityName: "",
  legalName: "",
  tradingName: "",
  entityType: "",
  status: "Active",
  erpSystemId: "",
  country: "",
  currency: "",
  groupCurrency: "USD",
  parentEntityCode: "",
  groupName: "",
  companyRegistrationNumber: "",
  industry: "",
  street: "",
  district: "",
  city: "",
  postalCode: "",
  region: "",
  taxIdType: "",
  taxId: "",
  vatRegistrationNumber: "",
  outgoingPaymentAccount: "",
  paymentMethods: [],
  paymentTerms: "",
};

function AddEntityDialog({
  open,
  onOpenChange,
  allEntities,
  onEntityAdded,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  allEntities: Entity[];
  onEntityAdded: (entity: Entity) => void;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState<AddEntityForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof AddEntityForm, string>>>({});
  const [saving, setSaving] = useState(false);

  const set = (field: keyof AddEntityForm, value: string | string[]) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));

    if (field === "country" && typeof value === "string") {
      const info = COUNTRY_MAP[value];
      if (info) {
        setForm(prev => ({ ...prev, country: value, currency: info.currency }));
      }
    }
  };

  const togglePaymentMethod = (method: string) => {
    setForm(prev => ({
      ...prev,
      paymentMethods: prev.paymentMethods.includes(method)
        ? prev.paymentMethods.filter(m => m !== method)
        : [...prev.paymentMethods, method],
    }));
  };

  const validate = (): boolean => {
    const errs: Partial<Record<keyof AddEntityForm, string>> = {};
    if (!form.entityCode.trim()) errs.entityCode = "Entity code is required";
    else if (allEntities.some(e => e.entityCode.toUpperCase() === form.entityCode.trim().toUpperCase())) {
      errs.entityCode = "Entity code already exists";
    }
    if (!form.entityName.trim()) errs.entityName = "Entity name is required";
    if (!form.legalName.trim()) errs.legalName = "Legal name is required";
    if (!form.entityType) errs.entityType = "Entity type is required";
    if (!form.erpSystemId) errs.erpSystemId = "ERP system is required";
    if (!form.country) errs.country = "Country is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setSaving(true);

    const countryInfo = COUNTRY_MAP[form.country] || { code: "XX", currency: form.currency };
    const id = `${form.entityCode.toLowerCase().replace(/[^a-z0-9]/g, "")}-${form.erpSystemId.toLowerCase().replace(/[^a-z0-9]/g, "")}`;

    const newEntity: Entity = {
      id,
      entityCode: form.entityCode.trim().toUpperCase(),
      entityName: form.entityName.trim(),
      legalName: form.legalName.trim(),
      tradingName: form.tradingName.trim() || null,
      erpSystemId: form.erpSystemId as Entity["erpSystemId"],
      country: form.country,
      countryCode: countryInfo.code,
      countryFlag: "",
      currency: form.currency || countryInfo.currency,
      groupCurrency: form.groupCurrency || "USD",
      entityType: form.entityType as EntityType,
      status: form.status,
      parentEntityCode: form.parentEntityCode.trim() || null,
      parentEntityName: form.parentEntityCode.trim()
        ? allEntities.find(e => e.entityCode === form.parentEntityCode.trim())?.entityName || null
        : null,
      childEntities: [],
      groupName: form.groupName.trim() || undefined,
      companyRegistrationNumber: form.companyRegistrationNumber.trim(),
      industry: form.industry || "Other",
      address: {
        street: form.street.trim(),
        district: form.district.trim() || null,
        city: form.city.trim(),
        postalCode: form.postalCode.trim(),
        region: form.region.trim() || null,
        country: form.country,
        countryFlag: "",
      },
      taxIdType: form.taxIdType,
      taxId: form.taxId.trim(),
      vatRegistrationNumber: form.vatRegistrationNumber.trim() || null,
      additionalVatRegistrations: [],
      outgoingPaymentAccount: form.outgoingPaymentAccount.trim(),
      paymentMethods: form.paymentMethods,
      paymentTerms: form.paymentTerms || "NET30 — Net 30 Days",
      invoicesYtd: 0,
      spendYtd: 0,
      openPOs: 0,
      openPOValue: 0,
      lastSynced: new Date().toISOString(),
      logo: null,
      internalNotes: [],
      apContacts: [],
      activity: [
        {
          date: new Date().toISOString(),
          type: "sync",
          title: "Entity created manually",
          detail: `Created by Mohanraja Sivakumar via Alevate AP`,
        },
      ],
    };

    setTimeout(() => {
      mockEntities.push(newEntity);
      onEntityAdded(newEntity);
      setSaving(false);
      onOpenChange(false);
      setForm(EMPTY_FORM);
      setErrors({});
      toast({
        title: "Entity created",
        description: `${newEntity.entityName} (${newEntity.entityCode}) has been added successfully.`,
      });
    }, 600);
  };

  const handleClose = () => {
    onOpenChange(false);
    setForm(EMPTY_FORM);
    setErrors({});
  };

  const sectionHeader = (title: string) => (
    <div className="flex items-center gap-2 pt-1">
      <span className="text-xs font-bold uppercase tracking-widest text-[#FA1468]">{title}</span>
      <div className="flex-1 h-px bg-border" />
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 gap-0" data-testid="dialog-add-entity">
        <DialogHeader className="px-6 pt-5 pb-4 border-b flex-shrink-0">
          <DialogTitle className="text-base font-semibold flex items-center gap-2">
            <Building2 className="h-4.5 w-4.5 text-[#FA1468]" />
            Add Entity
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Create a new company code, legal entity, or subsidiary. Fields marked <span className="text-[#FA1468]">*</span> are required.
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto px-6 py-4 flex-1 space-y-5" data-testid="form-add-entity">

          {/* ── Basic Information ─────────────────────────────────────────── */}
          {sectionHeader("Basic Information")}

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Entity Code" required error={errors.entityCode}>
              <Input
                placeholder="e.g. US03"
                value={form.entityCode}
                onChange={e => set("entityCode", e.target.value.toUpperCase())}
                className="font-mono"
                data-testid="input-entity-code"
              />
            </FormField>

            <FormField label="Entity Type" required error={errors.entityType}>
              <Select value={form.entityType} onValueChange={v => set("entityType", v)}>
                <SelectTrigger data-testid="select-entity-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Legal Entity">Legal Entity</SelectItem>
                  <SelectItem value="Business Unit">Business Unit</SelectItem>
                  <SelectItem value="Subsidiary">Subsidiary</SelectItem>
                  <SelectItem value="Branch">Branch</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
          </div>

          <FormField label="Entity Name" required error={errors.entityName}>
            <Input
              placeholder="e.g. Acme Corp US West"
              value={form.entityName}
              onChange={e => set("entityName", e.target.value)}
              data-testid="input-entity-name"
            />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Legal Name" required error={errors.legalName}>
              <Input
                placeholder="Full registered legal name"
                value={form.legalName}
                onChange={e => set("legalName", e.target.value)}
                data-testid="input-legal-name"
              />
            </FormField>

            <FormField label="Trading Name">
              <Input
                placeholder="DBA / trading name (optional)"
                value={form.tradingName}
                onChange={e => set("tradingName", e.target.value)}
                data-testid="input-trading-name"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Status">
              <Select value={form.status} onValueChange={v => set("status", v as EntityStatus)}>
                <SelectTrigger data-testid="select-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                  <SelectItem value="Blocked">Blocked</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Group Name">
              <Input
                placeholder="e.g. Acme Group"
                value={form.groupName}
                onChange={e => set("groupName", e.target.value)}
                data-testid="input-group-name"
              />
            </FormField>
          </div>

          {/* ── ERP & Financial ───────────────────────────────────────────── */}
          {sectionHeader("ERP & Financial")}

          <div className="grid grid-cols-2 gap-4">
            <FormField label="ERP System" required error={errors.erpSystemId}>
              <Select value={form.erpSystemId} onValueChange={v => set("erpSystemId", v)}>
                <SelectTrigger data-testid="select-erp-system">
                  <SelectValue placeholder="Select ERP" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SAP">SAP</SelectItem>
                  <SelectItem value="Oracle">Oracle</SelectItem>
                  <SelectItem value="NetSuite">NetSuite</SelectItem>
                  <SelectItem value="D365">Microsoft D365</SelectItem>
                  <SelectItem value="Business Central">Business Central</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Group Currency">
              <Select value={form.groupCurrency} onValueChange={v => set("groupCurrency", v)}>
                <SelectTrigger data-testid="select-group-currency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["USD", "EUR", "GBP", "CAD", "AUD", "JPY", "CHF", "SGD"].map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Payment Terms">
              <Select value={form.paymentTerms} onValueChange={v => set("paymentTerms", v)}>
                <SelectTrigger data-testid="select-payment-terms">
                  <SelectValue placeholder="Select terms" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NET15 — Net 15 Days">NET15 — Net 15 Days</SelectItem>
                  <SelectItem value="NET30 — Net 30 Days">NET30 — Net 30 Days</SelectItem>
                  <SelectItem value="NET45 — Net 45 Days">NET45 — Net 45 Days</SelectItem>
                  <SelectItem value="NET60 — Net 60 Days">NET60 — Net 60 Days</SelectItem>
                  <SelectItem value="NET90 — Net 90 Days">NET90 — Net 90 Days</SelectItem>
                  <SelectItem value="2/10 NET30 — 2% Discount if Paid Within 10 Days">2/10 NET30</SelectItem>
                  <SelectItem value="IMMEDIATE — Due on Receipt">Immediate / Due on Receipt</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Outgoing Payment Account">
              <Input
                placeholder="e.g. Citibank N.A."
                value={form.outgoingPaymentAccount}
                onChange={e => set("outgoingPaymentAccount", e.target.value)}
                data-testid="input-payment-account"
              />
            </FormField>
          </div>

          <FormField label="Payment Methods">
            <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1">
              {PAYMENT_METHOD_OPTIONS.map(method => (
                <label key={method} className="flex items-center gap-2 cursor-pointer" data-testid={`checkbox-pm-${method.toLowerCase()}`}>
                  <Checkbox
                    checked={form.paymentMethods.includes(method)}
                    onCheckedChange={() => togglePaymentMethod(method)}
                  />
                  <span className="text-sm">{method}</span>
                </label>
              ))}
            </div>
          </FormField>

          {/* ── Location ─────────────────────────────────────────────────── */}
          {sectionHeader("Location")}

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Country" required error={errors.country}>
              <Select value={form.country} onValueChange={v => set("country", v)}>
                <SelectTrigger data-testid="select-country">
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(COUNTRY_MAP).sort().map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Local Currency">
              <div className="flex gap-2">
                <Input
                  placeholder="e.g. USD"
                  value={form.currency}
                  onChange={e => set("currency", e.target.value.toUpperCase())}
                  className="font-mono"
                  maxLength={3}
                  data-testid="input-currency"
                />
                {form.currency && (
                  <div className="flex items-center px-2 text-xs text-muted-foreground bg-muted rounded-md border min-w-fit">
                    auto-filled
                  </div>
                )}
              </div>
            </FormField>
          </div>

          <FormField label="Street Address">
            <Input
              placeholder="Street address"
              value={form.street}
              onChange={e => set("street", e.target.value)}
              data-testid="input-street"
            />
          </FormField>

          <div className="grid grid-cols-3 gap-4">
            <FormField label="City">
              <Input
                placeholder="City"
                value={form.city}
                onChange={e => set("city", e.target.value)}
                data-testid="input-city"
              />
            </FormField>

            <FormField label="Postal Code">
              <Input
                placeholder="Postal / ZIP"
                value={form.postalCode}
                onChange={e => set("postalCode", e.target.value)}
                data-testid="input-postal-code"
              />
            </FormField>

            <FormField label="Region / State">
              <Input
                placeholder="State / Province"
                value={form.region}
                onChange={e => set("region", e.target.value)}
                data-testid="input-region"
              />
            </FormField>
          </div>

          <FormField label="District / Sub-area">
            <Input
              placeholder="District (optional)"
              value={form.district}
              onChange={e => set("district", e.target.value)}
              data-testid="input-district"
            />
          </FormField>

          {/* ── Tax & Registration ───────────────────────────────────────── */}
          {sectionHeader("Tax & Registration")}

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Industry">
              <Select value={form.industry} onValueChange={v => set("industry", v)}>
                <SelectTrigger data-testid="select-industry">
                  <SelectValue placeholder="Select industry" />
                </SelectTrigger>
                <SelectContent>
                  {INDUSTRY_OPTIONS.map(i => (
                    <SelectItem key={i} value={i}>{i}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Company Registration Number">
              <Input
                placeholder="e.g. 123456789 BC Ltd"
                value={form.companyRegistrationNumber}
                onChange={e => set("companyRegistrationNumber", e.target.value)}
                data-testid="input-company-reg"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Tax ID Type">
              <Select value={form.taxIdType} onValueChange={v => set("taxIdType", v)}>
                <SelectTrigger data-testid="select-tax-id-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {TAX_ID_TYPES.map(t => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Tax ID">
              <Input
                placeholder="Tax identifier"
                value={form.taxId}
                onChange={e => set("taxId", e.target.value)}
                className="font-mono"
                data-testid="input-tax-id"
              />
            </FormField>
          </div>

          <FormField label="VAT Registration Number">
            <Input
              placeholder="e.g. GB123456789 (optional)"
              value={form.vatRegistrationNumber}
              onChange={e => set("vatRegistrationNumber", e.target.value)}
              className="font-mono"
              data-testid="input-vat-number"
            />
          </FormField>

          {/* ── Hierarchy ────────────────────────────────────────────────── */}
          {sectionHeader("Hierarchy")}

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Parent Entity Code">
              <Select
                value={form.parentEntityCode}
                onValueChange={v => set("parentEntityCode", v === "__none__" ? "" : v)}
              >
                <SelectTrigger data-testid="select-parent-entity">
                  <SelectValue placeholder="None (top-level)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">None (top-level)</SelectItem>
                  {allEntities.map(e => (
                    <SelectItem key={e.id} value={e.entityCode}>
                      {e.entityCode} — {e.entityName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          </div>

        </div>

        <DialogFooter className="px-6 py-4 border-t flex-shrink-0 gap-2">
          <Button variant="outline" onClick={handleClose} disabled={saving} data-testid="button-cancel-add-entity">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={saving}
            className="bg-[#FA1468] hover:bg-[#FA1468] text-white min-w-[120px]"
            data-testid="button-confirm-add-entity"
          >
            {saving ? (
              <span className="flex items-center gap-2">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                Creating…
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5" />
                Create Entity
              </span>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Main page                                                                   */
/* ─────────────────────────────────────────────────────────────────────────── */
export default function EntitiesList() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [erpFilter, setErpFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [syncing, setSyncing] = useState(false);
  const [lastSynced] = useState("2026-03-10T05:12:00Z");
  const [addOpen, setAddOpen] = useState(false);
  const [localEntities, setLocalEntities] = useState<Entity[]>([]);

  const allEntities = useMemo(() => [...mockEntities, ...localEntities], [localEntities]);

  const filteredEntities = useMemo(() => {
    return allEntities.filter(entity => {
      const matchesSearch = !searchQuery ||
        entity.entityCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entity.entityName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesErp = erpFilter === "all" || entity.erpSystemId === erpFilter;
      const matchesType = typeFilter === "all" || entity.entityType === typeFilter;
      const matchesStatus = statusFilter === "all" || entity.status === statusFilter;
      return matchesSearch && matchesErp && matchesType && matchesStatus;
    });
  }, [allEntities, searchQuery, erpFilter, typeFilter, statusFilter]);

  const syncAge = useMemo(() => {
    const diff = Date.now() - new Date(lastSynced).getTime();
    return diff / (1000 * 60 * 60);
  }, [lastSynced]);
  const isStale = syncAge >= 4;

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      toast({ title: "Sync completed", description: `${allEntities.length} entities synced from ERP systems.` });
    }, 2000);
  };

  const handleExport = () => {
    toast({ title: "Export started", description: "Downloading entity data as CSV..." });
  };

  const formatSyncTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + ", " +
      d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
  };

  const uniqueErps = useMemo(() => {
    return Array.from(new Set(allEntities.map(e => e.erpSystemId)));
  }, [allEntities]);

  const handleEntityAdded = (entity: Entity) => {
    setLocalEntities(prev => [...prev, entity]);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col gap-3 p-4 border-b">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/master-data" className="transition-colors flex items-center gap-1" data-testid="link-breadcrumb-master-data">
            <ChevronLeft className="h-3.5 w-3.5" />
            Master Data
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium">Entities</span>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <Building2 className="h-5 w-5 text-muted-foreground flex-shrink-0" />
            <div>
              <h1 className="text-lg font-semibold leading-tight" data-testid="text-page-title">Entities</h1>
              <p className="text-xs text-muted-foreground" data-testid="text-page-subtitle">
                Organisational units synced from your ERP systems · {filteredEntities.length} entities
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground" data-testid="text-last-synced">
              <span className={`h-2 w-2 rounded-full ${isStale ? "bg-amber-500" : "bg-green-500"}`} />
              Last synced: {formatSyncTime(lastSynced)}
            </div>
            <Button variant="outline" size="sm" onClick={handleSync} disabled={syncing} data-testid="button-sync-now">
              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${syncing ? "animate-spin" : ""}`} />
              Sync Now
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport} data-testid="button-export">
              <Download className="h-3.5 w-3.5 mr-1.5" />
              Export
            </Button>
            <Button
              size="sm"
              onClick={() => setAddOpen(true)}
              className="bg-[#FA1468] hover:bg-[#FA1468] text-white"
              data-testid="button-add-entity"
            >
              <Plus className="h-3.5 w-3.5 mr-1.5" />
              Add Entity
            </Button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 p-4 border-b flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by entity code or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <Select value={erpFilter} onValueChange={setErpFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-erp-filter">
            <SelectValue placeholder="All ERPs" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All ERPs</SelectItem>
            {uniqueErps.map(erp => (
              <SelectItem key={erp} value={erp}>{ERP_BADGE_COLORS[erp]?.label || erp}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-type-filter">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Legal Entity">Legal Entity</SelectItem>
            <SelectItem value="Business Unit">Business Unit</SelectItem>
            <SelectItem value="Subsidiary">Subsidiary</SelectItem>
            <SelectItem value="Branch">Branch</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px]" data-testid="select-status-filter">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="Inactive">Inactive</SelectItem>
            <SelectItem value="Blocked">Blocked</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">Entity Code</TableHead>
              <TableHead>Entity Name</TableHead>
              <TableHead className="w-[100px]">ERP</TableHead>
              <TableHead>Country</TableHead>
              <TableHead className="w-[80px]">Currency</TableHead>
              <TableHead className="w-[120px]">Type</TableHead>
              <TableHead>Hierarchy</TableHead>
              <TableHead className="w-[90px]">Status</TableHead>
              <TableHead className="w-[40px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEntities.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                  No entities match your filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredEntities.map((entity) => (
                <TableRow
                  key={entity.id}
                  className="cursor-pointer hover:bg-[#F9FAFB] dark:hover:bg-muted/50 group"
                  onClick={() => navigate(`/master-data/entities/${entity.id}`)}
                  data-testid={`row-entity-${entity.id}`}
                >
                  <TableCell>
                    <span className="font-bold font-mono text-sm">{entity.entityCode}</span>
                    <CopyButton text={entity.entityCode} label={`Entity code ${entity.entityCode}`} />
                  </TableCell>
                  <TableCell className="text-sm">
                    <div className="flex items-center gap-2">
                      {entity.activity.some(a => a.title === "Entity created manually") && (
                        <Badge className="no-default-hover-elevate no-default-active-elevate border-0 text-[10px] px-1.5 py-0" style={{ backgroundColor: "#FFF0F6", color: "#FA1468" }}>
                          Manual
                        </Badge>
                      )}
                      {entity.entityName}
                    </div>
                  </TableCell>
                  <TableCell>
                    <ERPBadge erp={entity.erpSystemId} />
                  </TableCell>
                  <TableCell>
                    <span className="text-sm flex items-center gap-1.5">
                      {entity.countryCode ? (
                        <img src={`https://flagcdn.com/20x15/${entity.countryCode.toLowerCase()}.png`} alt={entity.country} className="inline-block w-5 h-auto rounded-sm" />
                      ) : null}
                      {entity.country}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{entity.currency}</TableCell>
                  <TableCell>
                    <TypePill type={entity.entityType} />
                  </TableCell>
                  <TableCell>
                    <HierarchyCell entity={entity} allEntities={allEntities} />
                  </TableCell>
                  <TableCell>
                    <StatusPill status={entity.status} />
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7 invisible group-hover:visible" onClick={(e) => e.stopPropagation()} data-testid={`button-menu-${entity.id}`}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => navigate(`/master-data/entities/${entity.id}`)} data-testid={`menu-view-${entity.id}`}>
                          <Eye className="h-4 w-4 mr-2" /> View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => {
                          navigator.clipboard.writeText(entity.entityCode);
                          toast({ title: `${entity.entityCode} copied` });
                        }} data-testid={`menu-copy-${entity.id}`}>
                          <Copy className="h-4 w-4 mr-2" /> Copy Entity Code
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate(`/invoices?entity=${entity.entityCode}`)} data-testid={`menu-invoices-${entity.id}`}>
                          <FileText className="h-4 w-4 mr-2" /> View Invoices
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate(`/purchase-orders?entity=${entity.entityCode}`)} data-testid={`menu-pos-${entity.id}`}>
                          <ShoppingCart className="h-4 w-4 mr-2" /> View Purchase Orders
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AddEntityDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        allEntities={allEntities}
        onEntityAdded={handleEntityAdded}
      />
    </div>
  );
}
