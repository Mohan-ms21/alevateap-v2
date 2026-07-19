import { useEffect, useMemo, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ExternalLink, MoreHorizontal, UserCheck, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Exception } from "@/components/ExceptionsTable";
import { CTA_LABELS } from "./resolutionLabels";
import type { StatusContext } from "@/types/invoice";
import {
  CATALOG_EXCEPTION_TYPES,
  buildSubmission,
  canSubmitAction,
  exceptionResolutionConfig,
  getVisibleFields,
  type ResolutionSectionSpec,
  type ResolutionSubmission,
} from "./exceptionResolutionConfig";
import {
  ComparisonCard,
  ComparisonSection,
  DocumentSummaryCard,
  FieldCorrectionDatePicker,
  FieldCorrectionInput,
  FieldCorrectionSearch,
  FieldCorrectionSelect,
  ResolutionActionCard,
  ResolutionBadgeList,
  ResolutionChecklist,
  ResolutionHelperText,
  ResolutionMessageCard,
  ResolutionNote,
  SupportingConditionText,
} from "./resolutionShared";

export { CATALOG_EXCEPTION_TYPES };
export type { ResolutionSubmission };

const RULE_NAME_BY_TYPE: Partial<Record<StatusContext, string>> = {
  "Price Variance": "Price Review",
  "Quantity Variance": "Quantity Review",
  "Tax Variance": "Tax Review",
  "Missing PO": "PO Validation",
  "Missing Header PO Reference": "PO Validation",
  "Missing GL Account": "GL Coding Review",
  "Missing Cost Center": "Cost Center Review",
  "Missing Tax Code": "Tax Code Review",
  "Missing Contract": "Contract Validation",
  "Missing Goods Receipt": "GR Validation",
  "Awaiting GR": "GR Validation",
  "Duplicate Detected": "Duplicate Detection",
  "Date Out of Range": "Date Review",
  "Date Logic Error": "Date Review",
  "Period Closed": "Posting Validation",
  "Supplier Blocked": "Supplier Validation",
  "Account Locked": "Account Validation",
  "UOM Mismatch": "UOM Validation",
  "Missing Required Field": "Data Completeness",
  "Missing Mandatory Data": "Data Completeness",
};

const TEAM_MEMBERS = [
  "Sarah Chen",
  "Marcus Webb",
  "Priya Nair",
  "Daniel Torres",
  "Lena Hoffmann",
  "James Okafor",
];

interface ExceptionResolutionPanelProps {
  isOpen: boolean;
  onClose: () => void;
  exception: Exception | null;
  onSubmit: (exception: Exception, submission: ResolutionSubmission) => void;
}

export default function ExceptionResolutionPanel({ isOpen, onClose, exception, onSubmit }: ExceptionResolutionPanelProps) {
  const [selectedAction, setSelectedAction] = useState<string>("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [showReassignDialog, setShowReassignDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [reassignTo, setReassignTo] = useState("");
  const { toast } = useToast();

  const config = useMemo(() => {
    if (!exception) return null;
    const builder = exceptionResolutionConfig[exception.type as string];
    return builder ? builder(exception) : null;
  }, [exception]);

  useEffect(() => {
    if (isOpen && config) {
      setSelectedAction(config.actions[0]?.id || "");
      setValues({});
      setChecked({});
    }
  }, [isOpen, config]);

  if (!exception || !config) return null;

  const action = config.actions.find((a) => a.id === selectedAction) || config.actions[0];
  const fields = getVisibleFields(config, action.id);
  const canSubmit = canSubmitAction(action, fields, values, checked);

  const handleSubmit = () => {
    onSubmit(exception, buildSubmission(action, values));
    onClose();
  };

  const handleOpenInvoice = () => {
    window.open(`/invoices/${exception.invoice}`, "_blank");
  };

  const handleReassign = () => {
    if (!reassignTo) return;
    toast({ title: "Invoice reassigned", description: `${exception.invoice} has been reassigned to ${reassignTo}.` });
    setShowReassignDialog(false);
    setReassignTo("");
    onClose();
  };

  const handleCancelInvoice = () => {
    toast({ title: "Invoice cancelled", description: `${exception.invoice} has been cancelled and removed from the queue.`, variant: "destructive" });
    setShowCancelDialog(false);
    onClose();
  };

  const setValue = (id: string) => (value: string) => setValues((v) => ({ ...v, [id]: value }));

  const renderSection = (field: ResolutionSectionSpec) => {
    switch (field.type) {
      case "note":
        return (
          <ResolutionNote
            key={field.id}
            id={field.id}
            label={field.label}
            value={values[field.id] || ""}
            onChange={setValue(field.id)}
            placeholder={field.placeholder}
          />
        );
      case "input":
        return (
          <FieldCorrectionInput
            key={field.id}
            id={field.id}
            label={field.label}
            value={values[field.id] || ""}
            onChange={setValue(field.id)}
            placeholder={field.placeholder}
          />
        );
      case "search":
        return (
          <div key={field.id} className="space-y-2">
            <FieldCorrectionSearch
              id={field.id}
              label={field.label}
              value={values[field.id] || ""}
              onChange={setValue(field.id)}
              placeholder={field.placeholder}
            />
            {field.applyToAllLines && (
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-border accent-pink-500"
                  checked={checked[`${field.id}-apply-all`] ?? false}
                  onChange={(e) => setChecked(prev => ({ ...prev, [`${field.id}-apply-all`]: e.target.checked }))}
                  data-testid={`checkbox-${field.id}-apply-all`}
                />
                <span className="text-sm text-muted-foreground">Apply this PO number to all lines</span>
              </label>
            )}
          </div>
        );
      case "date":
        return (
          <FieldCorrectionDatePicker
            key={field.id}
            id={field.id}
            label={field.label}
            value={values[field.id] || ""}
            onChange={setValue(field.id)}
          />
        );
      case "select":
        return (
          <FieldCorrectionSelect
            key={field.id}
            id={field.id}
            label={field.label}
            value={values[field.id] || ""}
            onChange={setValue(field.id)}
            options={field.options || []}
          />
        );
      case "dynamicField": {
        const common = {
          key: field.id,
          id: field.id,
          label: field.label,
          value: values[field.id] || "",
          onChange: setValue(field.id),
        };
        switch (field.fieldKind) {
          case "select":
            return <FieldCorrectionSelect {...common} options={field.options || []} />;
          case "date":
            return <FieldCorrectionDatePicker {...common} />;
          case "search":
            return <FieldCorrectionSearch {...common} placeholder={field.placeholder} />;
          default:
            return <FieldCorrectionInput {...common} placeholder={field.placeholder} />;
        }
      }
      case "checklist":
        return (
          <ResolutionChecklist
            key={field.id}
            id={field.id}
            label={field.label}
            items={field.items || []}
            checked={checked}
            onToggle={(key, value) => setChecked((prev) => ({ ...prev, [key]: value }))}
          />
        );
      case "kv":
        return <ComparisonCard key={field.id} label={field.label} rows={field.rows || []} warningRowIndex={field.warningRowIndex} />;
      case "compare":
        return <ComparisonSection key={field.id} cards={field.cards || []} />;
      case "alert":
        return (
          <ResolutionMessageCard
            key={field.id}
            variant={field.variant === "destructive" ? "error" : "warning"}
            text={field.text || ""}
          />
        );
      case "badges":
        return <ResolutionBadgeList key={field.id} label={field.label} items={field.items || []} />;
      case "info":
        return <ResolutionHelperText key={field.id} text={field.text || ""} />;
      default:
        return null;
    }
  };

  return (
    <>
      <Sheet open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-xl flex flex-col gap-0 p-0"
          data-testid="modal-exception-resolution"
        >
          <SheetHeader className="px-6 pt-6 pb-4 border-b">
            <div className="flex items-center justify-between gap-2">
              <SheetTitle data-testid="text-resolution-modal-title">Resolve: {exception.type}</SheetTitle>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="icon" variant="ghost" data-testid="button-resolution-more">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem
                    onSelect={() => { setReassignTo(""); setShowReassignDialog(true); }}
                    data-testid="menu-item-reassign"
                  >
                    <UserCheck className="h-4 w-4 mr-2" />
                    Reassign invoice
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => setShowCancelDialog(true)}
                    className="text-destructive focus:text-destructive"
                    data-testid="menu-item-cancel-invoice"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Cancel invoice
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </SheetHeader>

          <div className="space-y-4 flex-1 overflow-y-auto px-6 py-4">
            <DocumentSummaryCard
              documentNumber={exception.invoice}
              supplier={exception.vendor}
              amount={exception.amount}
              dueDate={exception.dueDate}
              status={exception.status}
            />

            <div className="space-y-3">
              <div>
                <p className="text-sm font-semibold">
                  Matched rule: <span className="font-semibold">{RULE_NAME_BY_TYPE[exception.type as StatusContext] ?? config.sectionTitle}</span>
                </p>
                <SupportingConditionText text={exception.supportingConditionText} />
              </div>

              {fields.map(renderSection)}

              {config.actions.length > 1 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Resolution action</p>
                  {config.actions.map((a) => (
                    <ResolutionActionCard
                      key={a.id}
                      id={a.id}
                      title={a.title}
                      description={a.description}
                      icon={a.icon}
                      selected={a.id === action.id}
                      future={a.future}
                      onSelect={setSelectedAction}
                    />
                  ))}
                </div>
              )}

              {action.warning && (
                <ResolutionMessageCard variant="error" text={action.warning} testId="alert-action-warning" />
              )}
            </div>

            <Button
              variant="outline"
              className="w-full"
              onClick={handleOpenInvoice}
              data-testid="button-open-invoice"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Open full invoice
            </Button>
          </div>

          <SheetFooter className="gap-2 px-6 py-4 border-t flex-row justify-end">
            <Button variant="outline" onClick={onClose} data-testid="button-resolution-cancel">
              {CTA_LABELS.cancel}
            </Button>
            <Button onClick={handleSubmit} disabled={!canSubmit} data-testid="button-resolution-submit">
              Submit
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Dialog open={showReassignDialog} onOpenChange={setShowReassignDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Reassign invoice</DialogTitle>
            <DialogDescription>
              Select a team member to take over {exception.invoice}.
            </DialogDescription>
          </DialogHeader>
          <Select value={reassignTo} onValueChange={setReassignTo}>
            <SelectTrigger data-testid="select-reassign-user">
              <SelectValue placeholder="Select team member..." />
            </SelectTrigger>
            <SelectContent>
              {TEAM_MEMBERS.map((name) => (
                <SelectItem key={name} value={name}>{name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DialogFooter className="gap-2 flex-row justify-end">
            <Button variant="outline" onClick={() => setShowReassignDialog(false)}>Cancel</Button>
            <Button onClick={handleReassign} disabled={!reassignTo} data-testid="button-confirm-reassign">
              Reassign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel invoice?</AlertDialogTitle>
            <AlertDialogDescription>
              {exception.invoice} will be cancelled and removed from the processing queue. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep invoice</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancelInvoice}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-cancel-invoice"
            >
              Cancel invoice
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
