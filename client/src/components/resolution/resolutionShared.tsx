import { useState } from "react";
import { AlertTriangle, Building2, Check, Search, X, type LucideIcon } from "lucide-react";
import type { Exception } from "@/components/ExceptionsTable";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import StatusBadge from "@/components/StatusBadge";
import { formatCurrency } from "./resolutionLabels";

export interface DocumentSummaryProps {
  documentNumber: string;
  supplier: string;
  amount: number;
  currency?: string;
  dueDate?: string;
  status?: string;
}

export function DocumentSummaryCard({ documentNumber, supplier, amount, currency, dueDate, status }: DocumentSummaryProps) {
  return (
    <Card className="p-3" data-testid="card-resolution-doc-summary">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="text-sm font-medium truncate">{supplier}</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className="text-xs font-mono">{documentNumber}</Badge>
          {status && <StatusBadge status={status} size="sm" />}
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 mt-2 flex-wrap">
        <span className="text-sm text-muted-foreground">Amount</span>
        <span className="text-sm font-semibold">
          {formatCurrency(amount)}
          {currency && currency !== "USD" ? ` ${currency}` : ""}
        </span>
      </div>
      {dueDate && (
        <div className="flex items-center justify-between gap-3 mt-1 flex-wrap">
          <span className="text-sm text-muted-foreground">Due date</span>
          <span className="text-sm">{dueDate}</span>
        </div>
      )}
    </Card>
  );
}

export function SupportingConditionText({ text }: { text?: string }) {
  if (!text || !text.trim()) return null;
  const conditions = text.split(";").map((c) => c.trim()).filter(Boolean);
  return (
    <p className="text-sm text-muted-foreground mt-0.5" data-testid="text-resolution-condition">
      {conditions.length > 1
        ? conditions.map((c, i) => (
            <span key={i} className="block">{c}</span>
          ))
        : text}
    </p>
  );
}

export interface ResolutionActionCardProps {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  selected: boolean;
  disabled?: boolean;
  future?: boolean;
  variant?: "default" | "warning" | "success";
  onSelect: (id: string) => void;
}

export function ResolutionActionCard({ id, title, description, icon: Icon, selected, disabled, future, onSelect }: ResolutionActionCardProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(id)}
      className={`w-full flex items-start gap-3 rounded-md border p-3 text-left transition-colors ${
        selected ? "border-pink-500 bg-pink-50 dark:bg-pink-950/20" : "border-border"
      } ${disabled ? "opacity-50 cursor-not-allowed" : "hover-elevate"}`}
      data-testid={`action-card-${id}`}
    >
      <span
        className={`mt-0.5 h-4 w-4 shrink-0 rounded-full border flex items-center justify-center ${
          selected ? "border-pink-500" : "border-muted-foreground/40"
        }`}
      >
        {selected && <span className="h-2 w-2 rounded-full bg-pink-500" />}
      </span>
      <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${selected ? "text-pink-600" : "text-muted-foreground"}`} />
      <span className="min-w-0">
        <span className="flex items-center gap-2">
          <span className="text-sm font-medium">{title}</span>
          {future && (
            <span className="inline-flex items-center rounded-full bg-blue-100 dark:bg-blue-900/40 px-2 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-300">
              Future
            </span>
          )}
        </span>
        <span className="block text-xs text-muted-foreground">{description}</span>
      </span>
    </button>
  );
}

export type MessageVariant = "info" | "warning" | "error" | "success";

const MESSAGE_STYLES: Record<MessageVariant, string> = {
  info: "border-border bg-muted/40 text-foreground",
  warning: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-200",
  error: "border-destructive/40 bg-destructive/5 text-destructive",
  success: "border-green-300 bg-green-50 text-green-900 dark:border-green-700 dark:bg-green-900/20 dark:text-green-200",
};

export function ResolutionMessageCard({ variant, text, testId }: { variant: MessageVariant; text: string; testId?: string }) {
  return (
    <div
      className={`flex items-start gap-2 rounded-md border p-3 text-sm ${MESSAGE_STYLES[variant]}`}
      data-testid={testId}
    >
      <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
      <span>{text}</span>
    </div>
  );
}

export function VarianceAlert({ text }: { text: string }) {
  return <ResolutionMessageCard variant="warning" text={text} />;
}

export interface ComparisonCardData {
  title?: string;
  label?: string;
  rows: [string, string][];
  statusBadge?: string;
  matchBadge?: string;
  state?: "warning" | "success";
  warningRowIndex?: number;
}

export function ComparisonCard({ title, label, rows, statusBadge, matchBadge, state, warningRowIndex }: ComparisonCardData) {
  const heading = title || label;
  return (
    <Card className={`p-3 ${state === "warning" ? "border-amber-300 dark:border-amber-700" : ""}${state === "success" ? "border-green-300 dark:border-green-700" : ""}`}>
      {(heading || statusBadge || matchBadge) && (
        <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
          {heading && <p className="text-xs font-medium text-muted-foreground">{heading}</p>}
          <span className="flex items-center gap-1.5">
            {statusBadge && <StatusBadge status={statusBadge} size="sm" />}
            {matchBadge && <Badge variant="secondary" className="text-xs">{matchBadge}</Badge>}
          </span>
        </div>
      )}
      <div className="space-y-1">
        {rows.map(([k, v], i) => (
          <div key={i} className="flex items-start justify-between gap-3 text-sm">
            <span className="text-muted-foreground shrink-0">{k}</span>
            <span className={`font-medium text-right flex items-start gap-1 justify-end min-w-0 ${i === warningRowIndex ? "text-amber-600 dark:text-amber-400" : ""}`}>
              {i === warningRowIndex && <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />}
              <span className="break-words min-w-0">{v}</span>
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function ComparisonSection({ cards }: { cards: ComparisonCardData[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {cards.map((card, i) => (
        <ComparisonCard key={i} {...card} />
      ))}
    </div>
  );
}

interface FieldCorrectionBaseProps {
  id: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  helperText?: string;
}

function FieldWrapper({ label, helperText, children }: { label?: string; helperText?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      {label && <Label className="text-xs">{label}</Label>}
      {children}
      {helperText && <p className="text-xs text-muted-foreground">{helperText}</p>}
    </div>
  );
}

export function FieldCorrectionInput({ id, label, value, onChange, placeholder, helperText }: FieldCorrectionBaseProps) {
  return (
    <FieldWrapper label={label} helperText={helperText}>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        data-testid={`input-resolution-${id}`}
      />
    </FieldWrapper>
  );
}

export function FieldCorrectionSearch({ id, label, value, onChange, placeholder, helperText }: FieldCorrectionBaseProps) {
  return (
    <FieldWrapper label={label} helperText={helperText}>
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          className="pl-8"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          data-testid={`input-resolution-${id}`}
        />
      </div>
    </FieldWrapper>
  );
}

export function FieldCorrectionDatePicker({ id, label, value, onChange, helperText }: FieldCorrectionBaseProps) {
  return (
    <FieldWrapper label={label} helperText={helperText}>
      <Input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        data-testid={`input-resolution-${id}`}
      />
    </FieldWrapper>
  );
}

export function FieldCorrectionSelect({ id, label, value, onChange, options, helperText }: FieldCorrectionBaseProps & { options: string[] }) {
  return (
    <FieldWrapper label={label} helperText={helperText}>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger data-testid={`select-resolution-${id}`}>
          <SelectValue placeholder="Select..." />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldWrapper>
  );
}

export function ResolutionNote({ id, label, value, onChange, placeholder, helperText }: FieldCorrectionBaseProps) {
  return (
    <FieldWrapper label={label} helperText={helperText}>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-h-[72px] text-sm"
        data-testid={`textarea-resolution-${id}`}
      />
    </FieldWrapper>
  );
}

export function ResolutionChecklist({ id, label, items, checked, onToggle }: {
  id: string;
  label?: string;
  items: string[];
  checked: Record<string, boolean>;
  onToggle: (key: string, value: boolean) => void;
}) {
  return (
    <Card className="p-3 space-y-2">
      {label && <p className="text-xs font-medium text-muted-foreground">{label}</p>}
      {items.map((item, i) => (
        <label key={i} className="flex items-center gap-2 text-sm cursor-pointer" data-testid={`checkbox-resolution-${id}-${i}`}>
          <Checkbox
            checked={!!checked[`${id}-${i}`]}
            onCheckedChange={(c) => onToggle(`${id}-${i}`, c === true)}
          />
          <span>{item}</span>
        </label>
      ))}
    </Card>
  );
}

export function ResolutionBadgeList({ label, items }: { label?: string; items: string[] }) {
  return (
    <div className="space-y-1.5">
      {label && <p className="text-xs font-medium text-muted-foreground">{label}</p>}
      <div className="flex flex-wrap gap-1.5">
        {items.map((item, i) => (
          <Badge key={i} variant="secondary" className="text-xs">{item}</Badge>
        ))}
      </div>
    </div>
  );
}

export function ResolutionHelperText({ text }: { text: string }) {
  return <p className="text-sm text-muted-foreground">{text}</p>;
}

export interface WbsLineItem {
  lineNo: number;
  description: string;
  amount: number;
  hasMultipleAssignments?: boolean;
}

export function WbsLineTable({
  id,
  lines,
  invoiceId,
  onChange,
}: {
  id: string;
  lines: WbsLineItem[];
  invoiceId?: string;
  onChange: (value: string) => void;
}) {
  const [wbsValues, setWbsValues] = useState<Record<number, string>>({});
  const [splitDialogOpen, setSplitDialogOpen] = useState(false);
  const [splitDialogLine, setSplitDialogLine] = useState<number | null>(null);

  const simpleLines = lines.filter((l) => !l.hasMultipleAssignments);

  const handleChange = (lineNo: number, val: string) => {
    const updated = { ...wbsValues, [lineNo]: val };
    setWbsValues(updated);
    const allFilled = simpleLines.every((l) => updated[l.lineNo]?.trim());
    onChange(allFilled ? JSON.stringify(updated) : "");
  };

  const handleOpenCoding = () => {
    const url = invoiceId ? `/invoices/${invoiceId}` : "/";
    window.open(url, "_blank");
    setSplitDialogOpen(false);
  };

  const openSplitDialog = (lineNo: number) => {
    setSplitDialogLine(lineNo);
    setSplitDialogOpen(true);
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2.5 rounded-md border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3">
        <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="text-sm text-amber-800 dark:text-amber-200">
          Quick fix supports one WBS per line. To split a line across multiple WBS elements or other accounting objects, open the document and edit coding details.
        </p>
      </div>
      <div className="rounded-md border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground w-10">#</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Description</th>
              <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground w-24">Amount</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Assignment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {lines.map((line) => (
              <tr key={line.lineNo}>
                <td className="px-3 py-2.5 text-muted-foreground tabular-nums">{line.lineNo}</td>
                <td className="px-3 py-2.5">{line.description}</td>
                <td className="px-3 py-2.5 text-right font-mono text-xs text-muted-foreground">
                  {formatCurrency(line.amount)}
                </td>
                <td className="px-3 py-2.5">
                  {line.hasMultipleAssignments ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="secondary" className="text-xs">Split assignment</Badge>
                      <button
                        type="button"
                        className="text-xs text-primary underline-offset-2 hover:underline"
                        onClick={handleOpenCoding}
                        data-testid={`link-open-coding-${line.lineNo}`}
                      >
                        Open coding
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Input
                        value={wbsValues[line.lineNo] || ""}
                        onChange={(e) => handleChange(line.lineNo, e.target.value)}
                        placeholder="Search WBS"
                        className="h-7 text-xs min-w-0"
                        data-testid={`input-wbs-line-${line.lineNo}`}
                      />
                      <button
                        type="button"
                        className="shrink-0 text-xs text-muted-foreground underline-offset-2 hover:underline whitespace-nowrap"
                        onClick={() => openSplitDialog(line.lineNo)}
                        data-testid={`link-split-required-${line.lineNo}`}
                      >
                        Split required?
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={splitDialogOpen} onOpenChange={setSplitDialogOpen}>
        <DialogContent data-testid="dialog-split-required">
          <DialogHeader>
            <DialogTitle>Split Assignment</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Split assignment must be maintained in the document coding view.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSplitDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleOpenCoding}>
              Open coding
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ── Delivery Note Line Table ──────────────────────────────────────────────────

export interface DeliveryLineItem {
  lineNo: number;
  poNumber: string;
  description: string;
  amount: number;
  currentDeliveryNote?: string;
}

export function DeliveryLineTable({ id, lines, onChange, allowPartial }: {
  id: string;
  lines: DeliveryLineItem[];
  onChange: (value: string) => void;
  allowPartial?: boolean;
}) {
  const [values, setValues] = useState<Record<number, string>>(
    Object.fromEntries(lines.map((l) => [l.lineNo, l.currentDeliveryNote || ""])),
  );

  const handleChange = (lineNo: number, val: string) => {
    const updated = { ...values, [lineNo]: val };
    setValues(updated);
    const allFilled = lines.every((l) => !!updated[l.lineNo]?.trim());
    onChange(allowPartial || allFilled ? JSON.stringify(updated) : "");
  };

  return (
    <div className="rounded-md border border-border overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground w-8">#</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground w-28">PO #</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Description</th>
            <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground w-20">Amount</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground w-44">Delivery Note</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {lines.map((line) => (
            <tr key={line.lineNo}>
              <td className="px-3 py-2 text-muted-foreground tabular-nums">{line.lineNo}</td>
              <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{line.poNumber}</td>
              <td className="px-3 py-2">{line.description}</td>
              <td className="px-3 py-2 text-right font-mono text-xs text-muted-foreground">
                {formatCurrency(line.amount)}
              </td>
              <td className="px-3 py-2">
                <Input
                  value={values[line.lineNo] || ""}
                  onChange={(e) => handleChange(line.lineNo, e.target.value)}
                  placeholder="Enter delivery note..."
                  className="h-7 text-xs"
                  data-testid={`input-delivery-note-line-${line.lineNo}`}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Line Type Table ────────────────────────────────────────────────────────────

const LINE_TYPE_OPTIONS = ["Goods", "Service", "Freight", "Material", "Text", "Expense"];

export interface LineTypeLineItem {
  lineNo: number;
  poNumber?: string;
  description: string;
  amount: number;
  currentLineType?: string;
}

export function LineTypeTable({ id, lines, onChange }: {
  id: string;
  lines: LineTypeLineItem[];
  onChange: (value: string) => void;
}) {
  const [values, setValues] = useState<Record<number, string>>(
    Object.fromEntries(lines.map((l) => [l.lineNo, l.currentLineType || ""])),
  );

  const handleChange = (lineNo: number, val: string) => {
    const updated = { ...values, [lineNo]: val };
    setValues(updated);
    const allFilled = lines.every((l) => !!updated[l.lineNo]);
    onChange(allFilled ? JSON.stringify(updated) : "");
  };

  return (
    <div className="rounded-md border border-border overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground w-8">#</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground w-28">PO #</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Description</th>
            <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground w-20">Amount</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground w-36">Line Type</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {lines.map((line) => (
            <tr key={line.lineNo}>
              <td className="px-3 py-2 text-muted-foreground tabular-nums">{line.lineNo}</td>
              <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{line.poNumber || "—"}</td>
              <td className="px-3 py-2">{line.description}</td>
              <td className="px-3 py-2 text-right font-mono text-xs text-muted-foreground">
                {formatCurrency(line.amount)}
              </td>
              <td className="px-3 py-2">
                <select
                  value={values[line.lineNo] || ""}
                  onChange={(e) => handleChange(line.lineNo, e.target.value)}
                  className="h-7 w-full rounded border border-input bg-background px-2 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
                  data-testid={`select-line-type-${line.lineNo}`}
                >
                  <option value="" disabled>Select type…</option>
                  {LINE_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── UOM Line Table ────────────────────────────────────────────────────────────

const UOM_OPTIONS = ["EA", "KG", "L", "M", "BOX", "HR", "DAY", "PC", "SET", "T", "M2", "M3"];

export interface UomLineItem {
  lineNo: number;
  poNumber?: string;
  description: string;
  poUom: string;
  amount: number;
  currentLineUom?: string;
}

export function UomLineTable({ id, lines, onChange }: {
  id: string;
  lines: UomLineItem[];
  onChange: (value: string) => void;
}) {
  const [values, setValues] = useState<Record<number, string>>(
    Object.fromEntries(lines.map((l) => [l.lineNo, l.currentLineUom || ""])),
  );

  const handleChange = (lineNo: number, val: string) => {
    const updated = { ...values, [lineNo]: val };
    setValues(updated);
    const allFilled = lines.every((l) => !!updated[l.lineNo]);
    onChange(allFilled ? JSON.stringify(updated) : "");
  };

  return (
    <div className="rounded-md border border-border overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground w-8">#</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground w-28">PO #</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Description</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground w-16">PO UOM</th>
            <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground w-20">Amount</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground w-28">Line UOM</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {lines.map((line) => (
            <tr key={line.lineNo}>
              <td className="px-3 py-2 text-muted-foreground tabular-nums">{line.lineNo}</td>
              <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{line.poNumber || "—"}</td>
              <td className="px-3 py-2">{line.description}</td>
              <td className="px-3 py-2 text-xs text-muted-foreground">{line.poUom}</td>
              <td className="px-3 py-2 text-right font-mono text-xs text-muted-foreground">
                {formatCurrency(line.amount)}
              </td>
              <td className="px-3 py-2">
                <select
                  value={values[line.lineNo] || ""}
                  onChange={(e) => handleChange(line.lineNo, e.target.value)}
                  className="h-7 w-full rounded border border-input bg-background px-2 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
                  data-testid={`select-uom-line-${line.lineNo}`}
                >
                  <option value="" disabled>Select UOM…</option>
                  {UOM_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Supplier Search ─────────────────────────────────────────────────────────

const MOCK_SUPPLIERS = [
  { name: "Acme Industrial Corp", supplierNumber: "S-10021", country: "US", erpProfile: "SAP-US-01", taxId: "US-EIN-12345678" },
  { name: "Globex Procurement AG", supplierNumber: "S-10034", country: "DE", erpProfile: "SAP-DE-02", taxId: "DE-UST-812940571" },
  { name: "Initech Solutions GmbH", supplierNumber: "S-10058", country: "DE", erpProfile: "SAP-DE-01", taxId: "DE-UST-192837465" },
  { name: "Umbrella Supply Ltd.", supplierNumber: "S-10072", country: "GB", erpProfile: "SAP-GB-01", taxId: "GB-VAT-987654321" },
  { name: "Veridian Technologies SRL", supplierNumber: "S-10085", country: "IT", erpProfile: "SAP-EU-03", taxId: "IT-PI-12345678901" },
  { name: "Soylent Logistics BV", supplierNumber: "S-10091", country: "NL", erpProfile: "SAP-EU-02", taxId: "NL-BTW-123456789B01" },
  { name: "MomCorp Facilities Inc.", supplierNumber: "S-10103", country: "US", erpProfile: "SAP-US-02", taxId: "US-EIN-87654321" },
  { name: "Stark Industries LLC", supplierNumber: "S-10117", country: "US", erpProfile: "SAP-US-01", taxId: "US-EIN-11223344" },
];

type SupplierEntry = (typeof MOCK_SUPPLIERS)[0];

export function SupplierSearch({ id, onChange }: {
  id: string;
  onChange: (value: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<SupplierEntry | null>(null);

  const filtered = query.length >= 2
    ? MOCK_SUPPLIERS.filter(
        (s) =>
          s.name.toLowerCase().includes(query.toLowerCase()) ||
          s.supplierNumber.toLowerCase().includes(query.toLowerCase()) ||
          s.taxId.toLowerCase().includes(query.toLowerCase()) ||
          s.country.toLowerCase().includes(query.toLowerCase()),
      )
    : [];

  const handleSelect = (item: SupplierEntry) => {
    setSelected(item);
    setQuery(item.name);
    onChange(item.supplierNumber);
  };

  const handleClear = () => {
    setSelected(null);
    setQuery("");
    onChange("");
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          className="pl-8"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!e.target.value) { onChange(""); setSelected(null); }
          }}
          placeholder="Search by name, supplier number, tax ID, or country…"
          data-testid={`input-supplier-search-${id}`}
        />
      </div>
      {filtered.length > 0 && !selected && (
        <div className="rounded-md border border-border divide-y divide-border overflow-hidden">
          {filtered.map((item) => (
            <button
              key={item.supplierNumber}
              type="button"
              className="w-full text-left px-3 py-2.5 hover-elevate"
              onClick={() => handleSelect(item)}
              data-testid={`option-supplier-${item.supplierNumber}`}
            >
              <p className="text-sm font-medium">{item.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {item.supplierNumber} · {item.country}{item.erpProfile ? ` · ${item.erpProfile}` : ""}
              </p>
            </button>
          ))}
        </div>
      )}
      {selected && (
        <div className="rounded-md border border-border p-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">{selected.name}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {selected.supplierNumber} · {selected.country}{selected.erpProfile ? ` · ${selected.erpProfile}` : ""}
            </p>
          </div>
          <Button size="icon" variant="ghost" onClick={handleClear} data-testid="button-supplier-clear">
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

// ── IBAN Search ───────────────────────────────────────────────────────────────

const MOCK_IBANS = [
  { iban: "DE89 3704 0044 0532 0130 00", bankName: "Commerzbank AG", type: "Primary" },
  { iban: "GB29 NWBK 6016 1331 9268 19", bankName: "NatWest Bank", type: "Primary" },
  { iban: "FR76 3000 6000 0112 3456 7890 189", bankName: "BNP Paribas", type: "Secondary" },
  { iban: "NL91 ABNA 0417 1643 00", bankName: "ABN AMRO", type: "Primary" },
  { iban: "CH93 0076 2011 6238 5295 7", bankName: "UBS Switzerland", type: "International" },
];

type IbanEntry = (typeof MOCK_IBANS)[0];

export function IbanDropdown({ id, bankAccounts, onChange }: {
  id: string;
  bankAccounts: { iban: string; bankName: string; type: string }[];
  onChange: (value: string) => void;
}) {
  const [selected, setSelected] = useState<string>("");

  const handleChange = (iban: string) => {
    setSelected(iban);
    onChange(iban);
  };

  const selectedAccount = bankAccounts.find((a) => a.iban === selected);

  return (
    <Select value={selected} onValueChange={handleChange}>
      <SelectTrigger className="h-auto py-2.5" data-testid={`select-iban-${id}`}>
        {selectedAccount ? (
          <div className="text-left">
            <p className="text-sm font-mono">{selectedAccount.iban}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{selectedAccount.bankName} · {selectedAccount.type}</p>
          </div>
        ) : (
          <SelectValue placeholder="Select IBAN" />
        )}
      </SelectTrigger>
      <SelectContent>
        {bankAccounts.map((account) => (
          <SelectItem key={account.iban} value={account.iban} className="py-2.5 cursor-pointer" data-testid={`option-iban-${account.iban.replace(/\s/g, "")}`}>
            <div>
              <p className="text-sm font-mono">{account.iban}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{account.bankName} · {account.type}</p>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function IbanSearch({ id, onChange }: {
  id: string;
  onChange: (value: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<IbanEntry | null>(null);

  const filtered = query.length >= 2
    ? MOCK_IBANS.filter(
        (b) =>
          b.iban.toLowerCase().includes(query.toLowerCase()) ||
          b.bankName.toLowerCase().includes(query.toLowerCase()) ||
          b.type.toLowerCase().includes(query.toLowerCase()),
      )
    : [];

  const handleSelect = (item: IbanEntry) => {
    setSelected(item);
    setQuery(item.iban);
    onChange(item.iban);
  };

  const handleClear = () => {
    setSelected(null);
    setQuery("");
    onChange("");
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          className="pl-8"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!e.target.value) { onChange(""); setSelected(null); }
          }}
          placeholder="Search by IBAN, bank name, or account type..."
          data-testid={`input-iban-search-${id}`}
        />
      </div>
      {filtered.length > 0 && !selected && (
        <div className="rounded-md border border-border divide-y divide-border overflow-hidden">
          {filtered.map((item) => (
            <button
              key={item.iban}
              type="button"
              className="w-full text-left px-3 py-2.5 hover-elevate"
              onClick={() => handleSelect(item)}
              data-testid={`option-iban-${item.iban.replace(/\s/g, "")}`}
            >
              <p className="text-sm font-mono">{item.iban}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{item.bankName} · {item.type}</p>
            </button>
          ))}
        </div>
      )}
      {selected && (
        <div className="rounded-md border border-border p-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-mono">{selected.iban}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{selected.bankName} · {selected.type}</p>
          </div>
          <Button size="icon" variant="ghost" onClick={handleClear} data-testid="button-iban-clear">
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

export function buildIssueSummary(exception: Exception): { conditionSentence: string; documentValue: string } {
  const sc = exception.supportingConditionText || "";
  const type = exception.type as string;

  // Build condition sentence – clean up "System-detected" suffix and apply per-type mappings
  let conditionSentence = sc.replace(" System-detected", "").trim();
  if (sc.includes("System-detected")) {
    if (sc.includes("Suspected Duplicate")) conditionSentence = "Document Is Suspected Duplicate";
    else if (sc.includes("UOM Mismatch")) conditionSentence = "UOM Does Not Match PO UOM";
    else if (sc.includes("Currency Mismatch")) conditionSentence = "Currency Does Not Match Expected Currency EUR";
    else if (sc.includes("Missing Goods Receipt") || sc.includes("Missing Service Entry")) conditionSentence = "Goods Receipt Is Not Recorded";
    else if (sc.includes("PO Invalid / Closed") || sc.includes("PO Invalid")) conditionSentence = "PO Number Is Invalid / Closed";
    else if (sc.includes("Supplier Not Found")) conditionSentence = "Supplier Not Found";
  }

  // Append "days" only when the trailing number is a duration in days —
  // i.e. the sentence ends with a bare number, doesn't already contain
  // "days" (e.g. "configured days 30"), and isn't a percentage ("% … 15").
  if (/\d+$/.test(conditionSentence) && !conditionSentence.includes("days") && !conditionSentence.includes("%") && !conditionSentence.includes("Count")) {
    conditionSentence = conditionSentence + " days";
  }

  // Document value: dateMatchingRows[0] → problematicValue → invoiceDate (dates) → per-type fallbacks
  let documentValue = "No value found";
  if (exception.dateMatchingRows?.[0]?.[1]) {
    documentValue = exception.dateMatchingRows[0][1];
  } else if (exception.problematicValue) {
    documentValue = exception.problematicValue;
  } else if (type === "Date Out of Range" && exception.invoiceDate) {
    documentValue = exception.invoiceDate;
  } else {
    switch (type) {
      case "Suspected Duplicate":
      case "Duplicate Detected":
        documentValue = exception.invoice;
        break;
      case "UOM Mismatch":
        documentValue = "EA (Each)";
        break;
      case "Currency Mismatch":
        documentValue = "GBP";
        break;
      case "Calculation / Amount Error":
      case "Variance Hold":
        documentValue = `${formatCurrency(exception.amount)} USD`;
        break;
      case "Line Item Structure Issue":
        documentValue = exception.problematicValue ? `${exception.problematicValue} lines` : "Multiple line items";
        break;
      case "Quantity Variance":
        documentValue = "Multiple line items";
        break;
      case "Payment Terms Issue":
        documentValue = "Net 60";
        break;
      case "Inactive GL Account":
        documentValue = "6900-900";
        break;
      case "Missing Goods Receipt":
      case "Awaiting GR":
        documentValue = "Not recorded";
        break;
      case "Supplier Bank Details Changed":
        documentValue = "DE89 3704 0044 0532 0130 00";
        break;
      case "Supplier Blocked":
        documentValue = exception.vendor;
        break;
      case "Supplier Not Found":
        documentValue = exception.vendor || "No value found";
        break;
      case "Closed / Invalid PO":
        documentValue = "PO-2023-8841";
        break;
      case "Document Context Mismatch":
        documentValue = "US";
        break;
      case "Supplier Identification Issue":
      case "Supplier Issue":
        documentValue = exception.vendor;
        break;
      default:
        break;
    }
  }

  return { conditionSentence, documentValue };
}

export function IssueSummaryStatement({ exception, hideDocumentValue }: { exception: Exception; hideDocumentValue?: boolean }) {
  const { conditionSentence, documentValue } = buildIssueSummary(exception);
  if (!conditionSentence) return null;
  return (
    <div
      className="rounded-md border border-amber-200 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/20 px-3 py-2.5 space-y-2"
      data-testid="card-issue-summary"
    >
      <div className="flex items-start gap-2">
        <AlertTriangle className="h-4 w-4 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="text-sm font-medium leading-snug" data-testid="text-resolution-condition">
          {conditionSentence}
        </p>
      </div>
      {(!hideDocumentValue || exception.matchLineNumber != null) && (
        <div className="pl-6 space-y-0.5">
          <p className="text-xs text-muted-foreground">Found in document</p>
          {exception.matchLineNumber != null ? (
            <p className="text-sm font-medium" data-testid="text-document-line">On line number {exception.matchLineNumber}</p>
          ) : (
            <p className="text-sm font-medium" data-testid="text-document-value">{documentValue}</p>
          )}
        </div>
      )}
    </div>
  );
}

export interface DuplicateCandidate {
  invoiceNumber: string;
  vendor: string;
  amount: number;
  invoiceDate: string;
  status: string;
  matchFields: string[];
}

function fmtShortDate(dateStr: string): string {
  try {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return dateStr;
  }
}

const MAX_VISIBLE_CANDIDATES = 5;

export function DuplicateCandidateSelector({
  candidates,
  selectedId,
  onSelect,
  showAll,
  onShowAll,
}: {
  candidates: DuplicateCandidate[];
  selectedId: string;
  onSelect: (id: string) => void;
  showAll?: boolean;
  onShowAll?: () => void;
}) {
  const visible = showAll ? candidates : candidates.slice(0, MAX_VISIBLE_CANDIDATES);
  const hasMore = !showAll && candidates.length > MAX_VISIBLE_CANDIDATES;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p className="text-xs font-medium text-muted-foreground">Matching documents</p>
        <Badge variant="secondary" className="text-xs">
          {candidates.length} {candidates.length === 1 ? "match" : "matches"} found
        </Badge>
      </div>
      <div className="space-y-1.5">
        {visible.map((c) => {
          const isSelected = c.invoiceNumber === selectedId;
          return (
            <button
              key={c.invoiceNumber}
              type="button"
              onClick={() => onSelect(c.invoiceNumber)}
              className={`w-full text-left rounded-md border p-2.5 transition-colors ${
                isSelected
                  ? "border-primary bg-primary/5 dark:bg-primary/10"
                  : "border-border bg-card hover-elevate"
              }`}
              data-testid={`button-duplicate-candidate-${c.invoiceNumber}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {isSelected && <Check className="h-3 w-3 text-primary shrink-0" />}
                    <p className="text-sm font-semibold leading-tight">{c.invoiceNumber}</p>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {c.vendor} · {fmtShortDate(c.invoiceDate)} · {formatCurrency(c.amount)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <StatusBadge status={c.status} size="sm" />
                  <p className="text-xs text-muted-foreground">
                    {c.matchFields.length} field {c.matchFields.length === 1 ? "match" : "matches"}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
        {hasMore && (
          <button
            type="button"
            className="w-full text-xs text-primary text-center py-1.5 hover:underline"
            onClick={onShowAll}
          >
            View all matches ({candidates.length})
          </button>
        )}
      </div>
    </div>
  );
}

export function DuplicateComparisonSection({
  currentDoc,
  candidate,
}: {
  currentDoc: { invoiceNumber: string; vendor: string; invoiceDate?: string; amount: number };
  candidate: DuplicateCandidate;
}) {
  const matchSet = new Set(candidate.matchFields.map((f) => f.toLowerCase()));
  const fmt = formatCurrency;

  const fields: { label: string; currentVal: string; candidateVal: string; matchKey: string }[] = [
    { label: "Document number", currentVal: currentDoc.invoiceNumber, candidateVal: candidate.invoiceNumber, matchKey: "document number" },
    { label: "Supplier", currentVal: currentDoc.vendor, candidateVal: candidate.vendor, matchKey: "supplier" },
    { label: "Document date", currentVal: fmtShortDate(currentDoc.invoiceDate || ""), candidateVal: fmtShortDate(candidate.invoiceDate), matchKey: "document date" },
    { label: "Amount", currentVal: fmt(currentDoc.amount), candidateVal: fmt(candidate.amount), matchKey: "amount" },
  ];

  const matchCount = candidate.matchFields.length;
  const totalFields = fields.length;

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">Field comparison</p>
      <div className="flex items-center gap-2 p-2.5 rounded-md text-xs font-medium border bg-muted/50 text-foreground border-border">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        {matchCount} of {totalFields} fields match
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Card className="p-3 space-y-2.5">
          <p className="text-xs font-semibold text-muted-foreground">This Document</p>
          {fields.map(({ label, currentVal }) => (
            <div key={label} className="space-y-0.5">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="text-sm font-medium break-words">{currentVal || "—"}</p>
            </div>
          ))}
          <div className="space-y-0.5">
            <p className="text-xs text-muted-foreground">Status</p>
            <p className="text-sm text-muted-foreground">—</p>
          </div>
        </Card>
        <Card className="p-3 space-y-2.5">
          <p className="text-xs font-semibold text-muted-foreground">Selected Duplicate</p>
          {fields.map(({ label, candidateVal, matchKey }) => {
            const matches = matchSet.has(matchKey);
            return (
              <div key={label} className="space-y-0.5">
                <p className="text-xs text-muted-foreground">{label}</p>
                <div className="flex items-center gap-1 flex-wrap">
                  <p className="text-sm font-medium break-words">{candidateVal || "—"}</p>
                  {matches && (
                    <Badge className="text-xs py-0 h-4 bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 border-0 no-default-active-elevate shrink-0">
                      MATCH
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
          <div className="space-y-0.5">
            <p className="text-xs text-muted-foreground">Status</p>
            <StatusBadge status={candidate.status} size="sm" />
          </div>
        </Card>
      </div>
    </div>
  );
}
