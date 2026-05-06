import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import { Plus, GripVertical, Pencil, Trash2, Info, Lock, FileText, List, HelpCircle, Globe, Building2, CheckCircle2, Circle } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { RuleCategory, RULE_CATEGORIES } from "@/types/settings";

const toSnakeCase = (str: string): string => {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s_]/g, "")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
};

const getTypeLabel = (type: string): string => {
  const labels: Record<string, string> = {
    text: "Text",
    number: "Number",
    date: "Date",
    select: "Single Select",
    multiselect: "Multi-Select",
    currency: "Currency",
    textarea: "Text Area",
  };
  return labels[type] || type;
};

interface Field {
  id: string;
  name: string;
  label: string;
  type: "text" | "number" | "date" | "select" | "multiselect" | "currency" | "textarea";
  required: boolean;
  hidden: boolean;
  aiExtractable: boolean;
  isSystem: boolean;
  helpText?: string;
  dropdownOptions?: string[];
  textValidation?: "none" | "numeric" | "alphanumeric";
  maxLength?: number;
  dateConstraint?: "any" | "past" | "future";
  dateFormat?: string;
  availableRuleTypes?: RuleCategory[];
}

const standardHeaderFields: Field[] = [
  { id: "h1", name: "source", label: "Source", type: "select", required: true, hidden: false, aiExtractable: false, isSystem: true, helpText: "Invoice ingestion source" },
  { id: "h2", name: "invoice_type", label: "Invoice Type", type: "select", required: true, hidden: false, aiExtractable: true, isSystem: true, helpText: "Type of invoice document" },
  { id: "h3", name: "invoice_number", label: "Invoice Number", type: "text", required: true, hidden: false, aiExtractable: true, isSystem: true, helpText: "Unique invoice identifier from the supplier" },
  { id: "h4", name: "credit_note_number", label: "Credit Note Number", type: "text", required: false, hidden: false, aiExtractable: true, isSystem: true, helpText: "Applicable for Credit Note documents only" },
  { id: "h5", name: "credit_reason", label: "Credit Reason", type: "text", required: false, hidden: false, aiExtractable: true, isSystem: true, helpText: "Reason for credit note issuance" },
  { id: "h6", name: "supplier_name", label: "Supplier Name", type: "select", required: true, hidden: false, aiExtractable: true, isSystem: true, helpText: "Name of the vendor/supplier" },
  { id: "h7", name: "supplier_id", label: "Supplier ID", type: "text", required: true, hidden: false, aiExtractable: true, isSystem: true, helpText: "Unique supplier identifier" },
  { id: "h8", name: "invoice_date", label: "Invoice Date", type: "date", required: true, hidden: false, aiExtractable: true, isSystem: true, helpText: "Date on the invoice document" },
  { id: "h9", name: "received_date", label: "Received Date", type: "date", required: false, hidden: false, aiExtractable: false, isSystem: true, helpText: "Date invoice was received" },
  { id: "h10", name: "posting_date", label: "Posting Date", type: "date", required: false, hidden: false, aiExtractable: false, isSystem: true, helpText: "Date for ERP posting" },
  { id: "h11", name: "due_date", label: "Due Date", type: "date", required: true, hidden: false, aiExtractable: true, isSystem: true, helpText: "Payment due date" },
  { id: "h12", name: "currency", label: "Currency", type: "select", required: true, hidden: false, aiExtractable: true, isSystem: true, helpText: "ISO currency code" },
  { id: "h13", name: "total_net_amount", label: "Total Net Amount", type: "currency", required: true, hidden: false, aiExtractable: true, isSystem: true, helpText: "Invoice amount before tax" },
  { id: "h14", name: "tax_amount", label: "Tax Amount", type: "currency", required: false, hidden: false, aiExtractable: true, isSystem: true, helpText: "Total tax amount" },
  { id: "h15", name: "total_gross_amount", label: "Total Gross Amount", type: "currency", required: true, hidden: false, aiExtractable: true, isSystem: true, helpText: "Invoice amount including tax" },
  { id: "h16", name: "po_number", label: "PO Number", type: "text", required: false, hidden: false, aiExtractable: true, isSystem: true, helpText: "Link to Purchase Order if applicable" },
  { id: "h17", name: "contract_reference", label: "Contract Reference", type: "text", required: false, hidden: false, aiExtractable: true, isSystem: true, helpText: "Associated contract number" },
  { id: "h18", name: "payment_terms", label: "Payment Terms", type: "select", required: false, hidden: false, aiExtractable: true, isSystem: true, helpText: "Payment terms lookup" },
  { id: "h19", name: "current_assignee", label: "Current Assignee", type: "select", required: false, hidden: false, aiExtractable: false, isSystem: true, helpText: "User assigned to process invoice" },
  { id: "h20", name: "supplier_vat_id", label: "Supplier VAT ID", type: "text", required: false, hidden: false, aiExtractable: true, isSystem: true, helpText: "Supplier's VAT registration number" },
  { id: "h21", name: "iban", label: "IBAN", type: "text", required: false, hidden: false, aiExtractable: true, isSystem: true, helpText: "International Bank Account Number" },
  { id: "h22", name: "delivery_note", label: "Delivery Note", type: "text", required: false, hidden: false, aiExtractable: true, isSystem: true, helpText: "Delivery note reference number" },
  { id: "h23", name: "posted_document", label: "Posted Document", type: "text", required: false, hidden: false, aiExtractable: false, isSystem: true, helpText: "ERP document number after posting" },
];

const standardLineFields: Field[] = [
  { id: "l1", name: "line_type", label: "Line Type", type: "select", required: true, hidden: false, aiExtractable: false, isSystem: true, helpText: "Type of line item" },
  { id: "l2", name: "description", label: "Description", type: "text", required: true, hidden: false, aiExtractable: true, isSystem: true, helpText: "Line item description from invoice" },
  { id: "l3", name: "quantity", label: "Quantity", type: "number", required: true, hidden: false, aiExtractable: true, isSystem: true, helpText: "Quantity of items" },
  { id: "l4", name: "uom", label: "UOM (Unit of Measure)", type: "select", required: false, hidden: false, aiExtractable: true, isSystem: true, helpText: "Unit of measure lookup" },
  { id: "l5", name: "unit_price", label: "Unit Price", type: "currency", required: true, hidden: false, aiExtractable: true, isSystem: true, helpText: "Price per unit" },
  { id: "l6", name: "tax", label: "Tax", type: "select", required: false, hidden: false, aiExtractable: true, isSystem: true, helpText: "Tax code lookup" },
  { id: "l7", name: "line_amount", label: "Line Amount", type: "currency", required: true, hidden: false, aiExtractable: true, isSystem: true, helpText: "Total amount for line" },
  { id: "l8", name: "gl_account", label: "GL Account", type: "select", required: false, hidden: false, aiExtractable: false, isSystem: true, helpText: "General Ledger account for coding" },
  { id: "l9", name: "cost_center", label: "Cost Center", type: "select", required: false, hidden: false, aiExtractable: false, isSystem: true, helpText: "Cost center lookup" },
  { id: "l10", name: "project_wbs_code", label: "Project / WBS Code", type: "select", required: false, hidden: false, aiExtractable: false, isSystem: true, helpText: "Project or WBS element lookup" },
  { id: "l11", name: "po_number", label: "PO Number", type: "select", required: false, hidden: false, aiExtractable: true, isSystem: true, helpText: "Purchase Order reference" },
  { id: "l12", name: "po_line_reference", label: "PO Line Reference", type: "number", required: false, hidden: false, aiExtractable: true, isSystem: true, helpText: "PO line number" },
  { id: "l13", name: "grn_reference", label: "GRN Reference", type: "text", required: false, hidden: false, aiExtractable: true, isSystem: true, helpText: "Goods Receipt Note reference" },
  { id: "l14", name: "delivery_note", label: "Delivery Note", type: "text", required: false, hidden: false, aiExtractable: true, isSystem: true, helpText: "Delivery note reference" },
];

const initialCustomHeaderFields: Field[] = [
  { id: "ch1", name: "project_code", label: "Project Code", type: "select", required: false, hidden: false, aiExtractable: true, isSystem: false, helpText: "Select the primary project for this invoice" },
  { id: "ch2", name: "department", label: "Department", type: "select", required: false, hidden: false, aiExtractable: false, isSystem: false },
  { id: "ch3", name: "internal_notes", label: "Internal Notes", type: "textarea", required: false, hidden: false, aiExtractable: false, isSystem: false, helpText: "Notes visible only to AP team" },
];

const initialCustomLineFields: Field[] = [
  { id: "cl1", name: "wbs_element", label: "WBS Element", type: "select", required: false, hidden: false, aiExtractable: false, isSystem: false, helpText: "Work Breakdown Structure element" },
  { id: "cl2", name: "profit_center", label: "Profit Center", type: "select", required: false, hidden: false, aiExtractable: false, isSystem: false },
];

interface Entity {
  id: string;
  name: string;
  type: "global" | "company_code";
}

const availableEntities: Entity[] = [
  { id: "global", name: "Global (Default)", type: "global" },
  { id: "1000", name: "1000 - US Operations", type: "company_code" },
  { id: "2000", name: "2000 - Europe Operations", type: "company_code" },
  { id: "3000", name: "3000 - APAC Operations", type: "company_code" },
  { id: "4000", name: "4000 - Latin America", type: "company_code" },
];

export default function FieldSettings() {
  const [activeTab, setActiveTab] = useState("header");
  const [selectedEntity, setSelectedEntity] = useState("global");
  const [systemHeaderFields, setSystemHeaderFields] = useState<Field[]>(standardHeaderFields);
  const [systemLineFields, setSystemLineFields] = useState<Field[]>(standardLineFields);
  const [customHeaderFields, setCustomHeaderFields] = useState<Field[]>(() => {
    try {
      const stored = localStorage.getItem("alevate_custom_header_fields");
      return stored ? JSON.parse(stored) : initialCustomHeaderFields;
    } catch { return initialCustomHeaderFields; }
  });
  const [customLineFields, setCustomLineFields] = useState<Field[]>(() => {
    try {
      const stored = localStorage.getItem("alevate_custom_line_fields");
      return stored ? JSON.parse(stored) : initialCustomLineFields;
    } catch { return initialCustomLineFields; }
  });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogContext, setDialogContext] = useState<"header" | "line">("header");
  const [newField, setNewField] = useState({ 
    name: "", 
    label: "", 
    type: "text" as Field["type"], 
    required: false, 
    aiExtractable: false,
    helpText: "",
    dropdownOptions: "",
    textValidation: "none" as "none" | "numeric" | "alphanumeric",
    maxLength: 255,
    dateConstraint: "any" as "any" | "past" | "future",
    dateFormat: "MM/DD/YYYY",
    availableRuleTypes: [] as RuleCategory[]
  });

  useEffect(() => {
    localStorage.setItem("alevate_custom_header_fields", JSON.stringify(customHeaderFields));
    window.dispatchEvent(new Event("storage"));
  }, [customHeaderFields]);

  useEffect(() => {
    localStorage.setItem("alevate_custom_line_fields", JSON.stringify(customLineFields));
    window.dispatchEvent(new Event("storage"));
  }, [customLineFields]);

  const handleOpenAddDialog = (context: "header" | "line") => {
    setDialogContext(context);
    setNewField({ 
      name: "", 
      label: "", 
      type: "text", 
      required: false, 
      aiExtractable: false, 
      helpText: "",
      dropdownOptions: "",
      textValidation: "none",
      maxLength: 255,
      dateConstraint: "any",
      dateFormat: "MM/DD/YYYY",
      availableRuleTypes: []
    });
    setIsDialogOpen(true);
  };

  const parseDropdownOptions = (input: string): string[] => {
    return input
      .split(/[\n,]+/)
      .map(opt => opt.trim())
      .filter(opt => opt.length > 0);
  };

  const handleAddField = () => {
    if (!newField.label || !newField.name) return;
    
    const field: Field = {
      id: `c${Date.now()}`,
      name: newField.name,
      label: newField.label,
      type: newField.type,
      required: newField.required,
      hidden: false,
      aiExtractable: newField.aiExtractable,
      isSystem: false,
      helpText: newField.helpText || undefined,
      availableRuleTypes: newField.availableRuleTypes.length > 0 ? newField.availableRuleTypes : undefined,
    };

    if (newField.type === "select" || newField.type === "multiselect") {
      field.dropdownOptions = parseDropdownOptions(newField.dropdownOptions);
    }
    if (newField.type === "text" || newField.type === "textarea") {
      field.maxLength = newField.maxLength;
    }
    if (newField.type === "text") {
      field.textValidation = newField.textValidation;
    }
    if (newField.type === "date") {
      field.dateConstraint = newField.dateConstraint;
      field.dateFormat = newField.dateFormat;
    }
    
    if (dialogContext === "header") {
      setCustomHeaderFields([...customHeaderFields, field]);
    } else {
      setCustomLineFields([...customLineFields, field]);
    }
    setNewField({ 
      name: "", 
      label: "", 
      type: "text", 
      required: false, 
      aiExtractable: false, 
      helpText: "",
      dropdownOptions: "",
      textValidation: "none",
      maxLength: 255,
      dateConstraint: "any",
      dateFormat: "MM/DD/YYYY",
      availableRuleTypes: []
    });
    setIsDialogOpen(false);
  };

  const handleDeleteField = (id: string, context: "header" | "line") => {
    if (context === "header") {
      setCustomHeaderFields(customHeaderFields.filter(f => f.id !== id));
    } else {
      setCustomLineFields(customLineFields.filter(f => f.id !== id));
    }
  };

  const handleToggleAiExtractable = (id: string, context: "header" | "line", checked: boolean) => {
    if (context === "header") {
      setCustomHeaderFields(customHeaderFields.map(f => f.id === id ? { ...f, aiExtractable: checked } : f));
    } else {
      setCustomLineFields(customLineFields.map(f => f.id === id ? { ...f, aiExtractable: checked } : f));
    }
  };

  const handleToggleRequired = (id: string, context: "header" | "line", checked: boolean, isSystem: boolean) => {
    if (context === "header") {
      if (isSystem) {
        setSystemHeaderFields(systemHeaderFields.map(f => f.id === id ? { ...f, required: checked } : f));
      } else {
        setCustomHeaderFields(customHeaderFields.map(f => f.id === id ? { ...f, required: checked } : f));
      }
    } else {
      if (isSystem) {
        setSystemLineFields(systemLineFields.map(f => f.id === id ? { ...f, required: checked } : f));
      } else {
        setCustomLineFields(customLineFields.map(f => f.id === id ? { ...f, required: checked } : f));
      }
    }
  };

  const handleToggleHidden = (id: string, context: "header" | "line", checked: boolean, isSystem: boolean) => {
    if (context === "header") {
      if (isSystem) {
        setSystemHeaderFields(systemHeaderFields.map(f => f.id === id ? { ...f, hidden: checked } : f));
      } else {
        setCustomHeaderFields(customHeaderFields.map(f => f.id === id ? { ...f, hidden: checked } : f));
      }
    } else {
      if (isSystem) {
        setSystemLineFields(systemLineFields.map(f => f.id === id ? { ...f, hidden: checked } : f));
      } else {
        setCustomLineFields(customLineFields.map(f => f.id === id ? { ...f, hidden: checked } : f));
      }
    }
  };

  const renderFieldRow = (field: Field, context: "header" | "line") => {
    const isEditable = !field.isSystem;
    
    return (
      <TableRow key={field.id} data-testid={`row-field-${field.id}`}>
        <TableCell>
          {isEditable ? (
            <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
          ) : (
            <Lock className="h-3.5 w-3.5 text-muted-foreground/50" />
          )}
        </TableCell>
        <TableCell>
          <div className="flex items-center gap-2">
            <span>{field.label}</span>
            {field.isSystem && (
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                System
              </Badge>
            )}
            {(field.name === "credit_note_number" || field.name === "credit_reason") && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[220px]">
                  <p className="text-xs">Only shown for Credit Note document type</p>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        </TableCell>
        <TableCell>
          <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">{field.name}</code>
        </TableCell>
        <TableCell>
          <Badge variant="outline" className="text-xs">{getTypeLabel(field.type)}</Badge>
        </TableCell>
        <TableCell>
          <Switch 
            checked={field.required} 
            onCheckedChange={(checked) => handleToggleRequired(field.id, context, checked, field.isSystem)}
            data-testid={`switch-required-${field.id}`}
          />
        </TableCell>
        <TableCell>
          <Switch 
            checked={field.hidden} 
            onCheckedChange={(checked) => handleToggleHidden(field.id, context, checked, field.isSystem)}
            data-testid={`switch-hidden-${field.id}`}
          />
        </TableCell>
        <TableCell className="max-w-[200px]">
          {field.helpText ? (
            <span className="text-xs text-muted-foreground truncate block" title={field.helpText}>
              {field.helpText}
            </span>
          ) : (
            <span className="text-xs text-muted-foreground/50">—</span>
          )}
        </TableCell>
        <TableCell className="text-right">
          {isEditable && (
            <div className="flex justify-end gap-1">
              <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-edit-field-${field.id}`}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8" 
                onClick={() => handleDeleteField(field.id, context)} 
                data-testid={`button-delete-field-${field.id}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </TableCell>
      </TableRow>
    );
  };

  const renderFieldTable = (
    systemFields: Field[], 
    customFields: Field[], 
    context: "header" | "line",
    title: string,
    description: string
  ) => (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <Button 
            size="sm" 
            onClick={() => handleOpenAddDialog(context)} 
            data-testid={`button-add-${context}-field`}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add {context === "header" ? "Header Field" : "Line Item Field"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"></TableHead>
              <TableHead>Display Name</TableHead>
              <TableHead>
                <div className="flex items-center gap-1.5">
                  <span>Field Name</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-[240px]">
                      <p className="text-xs">Unique system ID used for API and Rules. Map this to your ERP in the 'Integrations' page.</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Required</TableHead>
              <TableHead>Hide</TableHead>
              <TableHead>Field description</TableHead>
              <TableHead className="text-right w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {systemFields.map((field) => renderFieldRow(field, context))}
            {customFields.length > 0 && (
              <TableRow>
                <TableCell colSpan={8} className="bg-muted/30 py-2">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Custom Fields
                  </span>
                </TableCell>
              </TableRow>
            )}
            {customFields.map((field) => renderFieldRow(field, context))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6" data-testid="page-field-settings">
      <SettingsBreadcrumb items={[{ label: "Field Settings" }]} />

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Field Settings</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Configure invoice header fields and line item columns for data capture
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="entity-select" className="text-sm text-muted-foreground whitespace-nowrap">
            Configure for:
          </Label>
          <Select value={selectedEntity} onValueChange={setSelectedEntity}>
            <SelectTrigger id="entity-select" className="w-[220px]" data-testid="select-entity-scope">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {availableEntities.map((entity) => (
                <SelectItem key={entity.id} value={entity.id} data-testid={`option-entity-${entity.id}`}>
                  <div className="flex items-center gap-2">
                    {entity.type === "global" ? (
                      <Globe className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span>{entity.name}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedEntity !== "global" && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Configuring field settings for <strong>{availableEntities.find(e => e.id === selectedEntity)?.name}</strong>. 
            Settings inherit from Global and can be overridden at the company code level.
          </AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="header" className="gap-2" data-testid="tab-header-fields">
            <FileText className="h-4 w-4" />
            Header Fields
          </TabsTrigger>
          <TabsTrigger value="line" className="gap-2" data-testid="tab-line-fields">
            <List className="h-4 w-4" />
            Line Item Fields
          </TabsTrigger>
        </TabsList>

        <TabsContent value="header" className="space-y-4">
          {renderFieldTable(
            systemHeaderFields,
            customHeaderFields,
            "header",
            "Invoice Header Fields",
            "Fields that appear at the invoice level (e.g., Invoice #, Date, Supplier)"
          )}
        </TabsContent>

        <TabsContent value="line" className="space-y-4">
          {renderFieldTable(
            systemLineFields,
            customLineFields,
            "line",
            "Invoice Line Item Fields",
            "Fields that appear in the invoice line items table (e.g., Qty, Unit Price, Description)"
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Add Custom {dialogContext === "header" ? "Header Field" : "Line Item Field"}
            </DialogTitle>
            <DialogDescription>
              Create a new {dialogContext === "header" ? "field for invoice headers" : "field for invoice line items"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="field-label">Display Name</Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent side="right" className="max-w-[200px]">
                    <p className="text-xs">The name visible to users on the Invoice Detail screen.</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Input
                id="field-label"
                value={newField.label}
                onChange={(e) => setNewField({ 
                  ...newField, 
                  label: e.target.value,
                  name: toSnakeCase(e.target.value)
                })}
                placeholder={dialogContext === "header" ? "e.g., Project Code" : "e.g., WBS Element"}
                data-testid="input-field-label"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="field-name">Field Name</Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent side="right" className="max-w-[220px]">
                    <p className="text-xs">Unique system ID (snake_case). Used for API and Rules. Auto-generated from Display Name.</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Input
                id="field-name"
                value={newField.name}
                onChange={(e) => setNewField({ ...newField, name: toSnakeCase(e.target.value) })}
                placeholder="e.g., project_code"
                className="font-mono"
                data-testid="input-field-name"
              />
              <p className="text-xs text-muted-foreground">
                Lowercase letters, numbers, and underscores only.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="field-type">Field Type</Label>
              <Select value={newField.type} onValueChange={(v: Field["type"]) => setNewField({ ...newField, type: v })}>
                <SelectTrigger data-testid="select-field-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Text</SelectItem>
                  <SelectItem value="number">Number</SelectItem>
                  <SelectItem value="date">Date</SelectItem>
                  <SelectItem value="currency">Currency</SelectItem>
                  <SelectItem value="select">Single Select</SelectItem>
                  <SelectItem value="multiselect">Multi-Select</SelectItem>
                  <SelectItem value="textarea">Text Area</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(newField.type === "select" || newField.type === "multiselect") && (
              <div className="space-y-2">
                <Label htmlFor="field-options">Dropdown Options</Label>
                <Textarea
                  id="field-options"
                  value={newField.dropdownOptions}
                  onChange={(e) => setNewField({ ...newField, dropdownOptions: e.target.value })}
                  placeholder="Enter options separated by commas or new lines (e.g. Option A, Option B)"
                  className="min-h-[80px]"
                  data-testid="textarea-dropdown-options"
                />
                <p className="text-xs text-muted-foreground">
                  Separate options with commas or new lines. Great for pasting from Excel.
                </p>
              </div>
            )}

            {newField.type === "text" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="field-validation">Validation</Label>
                  <Select 
                    value={newField.textValidation} 
                    onValueChange={(v: "none" | "numeric" | "alphanumeric") => setNewField({ ...newField, textValidation: v })}
                  >
                    <SelectTrigger data-testid="select-text-validation">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="numeric">Numeric Only</SelectItem>
                      <SelectItem value="alphanumeric">Alphanumeric</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="field-maxlength">Max Character Length</Label>
                  <Input
                    id="field-maxlength"
                    type="number"
                    value={newField.maxLength}
                    onChange={(e) => setNewField({ ...newField, maxLength: parseInt(e.target.value) || 255 })}
                    min={1}
                    max={4000}
                    className="w-32"
                    data-testid="input-max-length"
                  />
                </div>
              </>
            )}

            {newField.type === "date" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="field-date-constraint">Date Constraint</Label>
                  <Select 
                    value={newField.dateConstraint} 
                    onValueChange={(v: "any" | "past" | "future") => setNewField({ ...newField, dateConstraint: v })}
                  >
                    <SelectTrigger data-testid="select-date-constraint">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any Date</SelectItem>
                      <SelectItem value="past">Past Only</SelectItem>
                      <SelectItem value="future">Future Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="field-date-format">Date Format</Label>
                  <Select 
                    value={newField.dateFormat} 
                    onValueChange={(v: string) => setNewField({ ...newField, dateFormat: v })}
                  >
                    <SelectTrigger data-testid="select-date-format">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                      <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                      <SelectItem value="YYYY-MM-DD">YYYY-MM-DD (ISO)</SelectItem>
                      <SelectItem value="DD-MMM-YYYY">DD-MMM-YYYY</SelectItem>
                      <SelectItem value="MMM DD, YYYY">MMM DD, YYYY</SelectItem>
                      <SelectItem value="DD.MM.YYYY">DD.MM.YYYY</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            {newField.type === "textarea" && (
              <div className="space-y-2">
                <Label htmlFor="field-textarea-maxlength">Max Character Length</Label>
                <Input
                  id="field-textarea-maxlength"
                  type="number"
                  value={newField.maxLength}
                  onChange={(e) => setNewField({ ...newField, maxLength: parseInt(e.target.value) || 255 })}
                  min={1}
                  max={10000}
                  className="w-32"
                  data-testid="input-textarea-max-length"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="field-help">Help Text (optional)</Label>
              <Input
                id="field-help"
                value={newField.helpText}
                onChange={(e) => setNewField({ ...newField, helpText: e.target.value })}
                placeholder="Tooltip shown to AP Clerk on invoice screen"
                data-testid="input-field-help"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label>Available in Rule Types</Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent side="right" className="max-w-[240px]">
                    <p className="text-xs">Select which business rule categories can use this field for conditions and actions. If none selected, field will not be visible in any rules.</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className="rounded-md border p-3 space-y-2 bg-muted/20">
                <div className="flex items-center justify-between pb-2 border-b">
                  <span className={`text-xs ${newField.availableRuleTypes.length === 0 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}`}>
                    {newField.availableRuleTypes.length === 0 
                      ? "Not visible in any rules" 
                      : `${newField.availableRuleTypes.length} of ${RULE_CATEGORIES.length} selected`}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 text-xs px-2"
                    onClick={() => {
                      if (newField.availableRuleTypes.length === RULE_CATEGORIES.length) {
                        setNewField({ ...newField, availableRuleTypes: [] });
                      } else {
                        setNewField({ ...newField, availableRuleTypes: [...RULE_CATEGORIES] });
                      }
                    }}
                    data-testid="button-toggle-all-rules"
                  >
                    {newField.availableRuleTypes.length === RULE_CATEGORIES.length ? "Clear All" : "Select All"}
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {RULE_CATEGORIES.map((category) => {
                    const isSelected = newField.availableRuleTypes.includes(category);
                    return (
                      <label
                        key={category}
                        className={`flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors ${
                          isSelected 
                            ? "bg-primary/10 border border-primary/30" 
                            : "hover-elevate border border-transparent"
                        }`}
                        data-testid={`checkbox-rule-${category.toLowerCase().replace(/[^a-z]/g, '-')}`}
                      >
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setNewField({ 
                                ...newField, 
                                availableRuleTypes: [...newField.availableRuleTypes, category] 
                              });
                            } else {
                              setNewField({ 
                                ...newField, 
                                availableRuleTypes: newField.availableRuleTypes.filter(t => t !== category) 
                              });
                            }
                          }}
                        />
                        <span className="text-sm">{category}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="field-required">Required Field</Label>
              <Switch
                id="field-required"
                checked={newField.required}
                onCheckedChange={(checked) => setNewField({ ...newField, required: checked })}
                data-testid="switch-new-required"
              />
            </div>

            <Alert className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900">
              <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <AlertDescription className="text-xs text-blue-800 dark:text-blue-300">
                Custom fields are used for internal processing and extraction. Posting these fields to an ERP is currently supported only for OpenAPI and File-based (FBDI) integrations.
              </AlertDescription>
            </Alert>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} data-testid="button-cancel-add-field">
              Cancel
            </Button>
            <Button onClick={handleAddField} disabled={!newField.label || !newField.name} data-testid="button-submit-add-field">
              Add Field
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
