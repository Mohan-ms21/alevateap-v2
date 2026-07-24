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
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ExternalLink, MoreHorizontal, Search, User, Users, UserCheck, XCircle, X, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Exception, DuplicateCandidate } from "@/components/ExceptionsTable";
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
  DeliveryLineTable,
  LineTypeTable,
  UomLineTable,
  SupplierSearch,
  DocumentSummaryCard,
  FieldCorrectionDatePicker,
  FieldCorrectionInput,
  FieldCorrectionSearch,
  FieldCorrectionSelect,
  IbanDropdown,
  IbanSearch,
  IssueSummaryStatement,
  ResolutionActionCard,
  ResolutionBadgeList,
  ResolutionChecklist,
  ResolutionHelperText,
  ResolutionMessageCard,
  ResolutionNote,
  WbsLineTable,
  DuplicateCandidateSelector,
  DuplicateComparisonSection,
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

const PLATFORM_USERS = [
  { id: "U-1001", name: "John Smith" },
  { id: "U-1002", name: "Sarah Johnson" },
  { id: "U-1003", name: "Michael Chen" },
  { id: "U-1004", name: "Emily Davis" },
  { id: "U-1005", name: "Robert Wilson" },
  { id: "U-1006", name: "Lisa Anderson" },
];

const PLATFORM_GROUPS = [
  { id: "G-2001", name: "AP Specialist" },
  { id: "G-2002", name: "AP Manager" },
  { id: "G-2003", name: "Finance Approvers" },
  { id: "G-2004", name: "Compliance Team" },
  { id: "G-2005", name: "Master Data Team" },
  { id: "G-2006", name: "Procurement Team" },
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

  // Reassign state
  const [showReassignDialog, setShowReassignDialog] = useState(false);
  const [assignType, setAssignType] = useState<"specific_user" | "user_group">("specific_user");
  const [assignSearch, setAssignSearch] = useState("");
  const [assignValue, setAssignValue] = useState("");

  // Cancel state
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelSubject, setCancelSubject] = useState("");
  const [cancelBody, setCancelBody] = useState("");

  // Duplicate candidate state
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>("");
  const [showAllCandidates, setShowAllCandidates] = useState(false);

  const { toast } = useToast();

  const config = useMemo(() => {
    if (!exception) return null;
    const builder = exceptionResolutionConfig[exception.type as string];
    return builder ? builder(exception) : null;
  }, [exception]);

  useEffect(() => {
    if (isOpen && config) {
      setSelectedAction(config.noDefaultSelection ? "" : (config.actions[0]?.id || ""));
      const defaults: Record<string, string> = {};
      config.fields.forEach((f) => { if (f.defaultValue) defaults[f.id] = f.defaultValue; });
      setValues(defaults);
      setChecked({});
      // Init duplicate candidate selection — pick the first (highest confidence) candidate
      const isDup = exception?.type === "Suspected Duplicate" || exception?.type === "Duplicate Detected";
      if (isDup && exception?.duplicateCandidates?.length) {
        setSelectedCandidateId(exception.duplicateCandidates[0].invoiceNumber);
      } else if (isDup && exception?.duplicateMatch) {
        setSelectedCandidateId(exception.duplicateMatch.invoiceNumber);
      } else {
        setSelectedCandidateId("");
      }
      setShowAllCandidates(false);
    }
  }, [isOpen, config]);

  // Pre-fill cancel email when dialog opens
  useEffect(() => {
    if (showCancelDialog && exception) {
      setCancelSubject(`Document Cancellation Notice – ${exception.invoice}`);
      setCancelBody(
        `Dear ${exception.vendor},\n\nWe are writing to inform you that document ${exception.invoice} has been cancelled and will not be processed.\n\nPlease contact our AP team if you have any questions.\n\nKind regards,\nAccounts Payable`
      );
    }
  }, [showCancelDialog, exception]);

  if (!exception || !config) return null;

  const isDuplicateException = exception.type === "Suspected Duplicate" || exception.type === "Duplicate Detected";

  const duplicateCandidates: DuplicateCandidate[] = isDuplicateException
    ? exception.duplicateCandidates && exception.duplicateCandidates.length > 0
      ? exception.duplicateCandidates
      : exception.duplicateMatch
        ? [{ invoiceNumber: exception.duplicateMatch.invoiceNumber, vendor: exception.duplicateMatch.vendor, amount: exception.duplicateMatch.amount, invoiceDate: exception.duplicateMatch.invoiceDate, status: exception.duplicateMatch.status, matchFields: ["Supplier", "Document Date", "Amount"], confidence: "High" as const }]
        : []
    : [];

  const selectedCandidate = duplicateCandidates.find((c) => c.invoiceNumber === selectedCandidateId) ?? null;

  const action = config.actions.find((a) => a.id === selectedAction) || (config.noDefaultSelection ? null : config.actions[0] ?? null);
  const fields = getVisibleFields(config, action?.id ?? "");
  const baseCanSubmit = action ? canSubmitAction(action, fields, values, checked) : false;
  const canSubmit = isDuplicateException && action?.id === "duplicate"
    ? baseCanSubmit && !!selectedCandidateId
    : baseCanSubmit;

  const handleSubmit = () => {
    if (!action) return;
    onSubmit(exception, buildSubmission(action, values));
    onClose();
  };

  const handleOpenDocument = () => {
    window.open(`/invoices/${exception.invoice}`, "_blank");
  };

  const openReassign = () => {
    setAssignType("specific_user");
    setAssignSearch("");
    setAssignValue("");
    setShowReassignDialog(true);
  };

  const handleReassign = () => {
    if (!assignValue) return;
    const label = assignType === "specific_user"
      ? PLATFORM_USERS.find(u => u.id === assignValue)?.name
      : PLATFORM_GROUPS.find(g => g.id === assignValue)?.name;
    toast({ title: "Document reassigned", description: `${exception.invoice} has been reassigned to ${label}.` });
    setShowReassignDialog(false);
    onClose();
  };

  const handleCancelDocument = () => {
    toast({
      title: "Document cancelled",
      description: `${exception.invoice} has been cancelled and the supplier has been notified.`,
      variant: "destructive",
    });
    setShowCancelDialog(false);
    onClose();
  };

  const setValue = (id: string) => (value: string) => setValues((v) => ({ ...v, [id]: value }));

  // Derived reassign search
  const directory = assignType === "specific_user" ? PLATFORM_USERS : PLATFORM_GROUPS;
  const suggestions = assignSearch.length > 0 && !assignValue
    ? directory.filter(s => s.name.toLowerCase().includes(assignSearch.toLowerCase()))
    : [];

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
      case "wbsLineTable":
        return (
          <WbsLineTable
            key={field.id}
            id={field.id}
            lines={field.wbsLines || []}
            invoiceId={exception.invoice}
            onChange={(v) => setValues((prev) => ({ ...prev, [field.id]: v }))}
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
      case "deliveryLineTable":
        return (
          <DeliveryLineTable
            key={field.id}
            id={field.id}
            lines={field.deliveryLines || []}
            allowPartial={field.allowPartial}
            onChange={(v) => setValues((prev) => ({ ...prev, [field.id]: v }))}
          />
        );
      case "lineTypeTable":
        return (
          <LineTypeTable
            key={field.id}
            id={field.id}
            lines={field.lineTypeLines || []}
            onChange={(v) => setValues((prev) => ({ ...prev, [field.id]: v }))}
          />
        );
      case "uomLineTable":
        return (
          <UomLineTable
            key={field.id}
            id={field.id}
            lines={field.uomLines || []}
            onChange={(v) => setValues((prev) => ({ ...prev, [field.id]: v }))}
          />
        );
      case "supplierSearch":
        return (
          <SupplierSearch
            key={field.id}
            id={field.id}
            onChange={(v) => setValues((prev) => ({ ...prev, [field.id]: v }))}
          />
        );
      case "ibanDropdown":
        return (
          <IbanDropdown
            key={field.id}
            id={field.id}
            bankAccounts={field.bankAccounts ?? []}
            onChange={(v) => setValues((prev) => ({ ...prev, [field.id]: v }))}
          />
        );
      case "ibanSearch":
        return (
          <IbanSearch
            key={field.id}
            id={field.id}
            onChange={(v) => setValues((prev) => ({ ...prev, [field.id]: v }))}
          />
        );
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
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuItem onSelect={openReassign} data-testid="menu-item-reassign">
                    <UserCheck className="h-4 w-4 mr-2" />
                    Reassign document
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => setShowCancelDialog(true)}
                    className="text-destructive focus:text-destructive"
                    data-testid="menu-item-cancel-document"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Cancel document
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
              <div className="space-y-2">
                <p className="text-sm font-semibold">
                  Matched rule: <span className="font-semibold">{RULE_NAME_BY_TYPE[exception.type as StatusContext] ?? config.sectionTitle}</span>
                </p>
                <IssueSummaryStatement exception={exception} hideDocumentValue={config.hideDocumentValue || config.fields.some((f) => f.type === "deliveryLineTable" || f.type === "wbsLineTable" || f.type === "lineTypeTable" || f.type === "uomLineTable")} />
              </div>

              {isDuplicateException ? (
                <div className="space-y-4">
                  {duplicateCandidates.length > 0 && (
                    <DuplicateCandidateSelector
                      candidates={duplicateCandidates}
                      selectedId={selectedCandidateId}
                      onSelect={setSelectedCandidateId}
                      showAll={showAllCandidates}
                      onShowAll={() => setShowAllCandidates(true)}
                    />
                  )}
                  {selectedCandidate && (
                    <DuplicateComparisonSection
                      currentDoc={{
                        invoiceNumber: exception.invoice,
                        vendor: exception.vendor,
                        invoiceDate: exception.invoiceDate,
                        amount: exception.amount,
                      }}
                      candidate={selectedCandidate}
                    />
                  )}
                </div>
              ) : (
                fields.map(renderSection)
              )}

              {config.actions.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Resolution action</p>
                  {config.actions.map((a) => (
                    <ResolutionActionCard
                      key={a.id}
                      id={a.id}
                      title={a.title}
                      description={a.description}
                      icon={a.icon}
                      selected={a.id === (action?.id ?? "")}
                      future={a.future}
                      onSelect={setSelectedAction}
                    />
                  ))}
                </div>
              )}

              {isDuplicateException && action?.id === "duplicate" ? (
                selectedCandidateId && (
                  <ResolutionMessageCard
                    variant="error"
                    text={`Confirming as duplicate will cancel this document and link it to ${selectedCandidateId}.`}
                    testId="alert-action-warning"
                  />
                )
              ) : (
                action?.warning && (
                  <ResolutionMessageCard variant="error" text={action.warning} testId="alert-action-warning" />
                )
              )}
            </div>

            <Button
              variant="outline"
              className="w-full"
              onClick={handleOpenDocument}
              data-testid="button-open-invoice"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Open document
            </Button>
          </div>

          <SheetFooter className="gap-2 px-6 py-4 border-t flex-row justify-end">
            <Button variant="outline" onClick={onClose} data-testid="button-resolution-cancel">
              {action ? CTA_LABELS.cancel : "Close"}
            </Button>
            {(action || config.noDefaultSelection) && (
              <Button onClick={handleSubmit} disabled={!canSubmit} data-testid="button-resolution-submit">
                Submit
              </Button>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Reassign Document Dialog */}
      <Dialog open={showReassignDialog} onOpenChange={setShowReassignDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reassign document</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Assignment type</Label>
              <Select
                value={assignType}
                onValueChange={(v) => {
                  setAssignType(v as "specific_user" | "user_group");
                  setAssignSearch("");
                  setAssignValue("");
                }}
              >
                <SelectTrigger data-testid="select-reassign-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="specific_user">
                    <span className="flex items-center gap-2">
                      <User className="h-3.5 w-3.5" />
                      Specific User
                    </span>
                  </SelectItem>
                  <SelectItem value="user_group">
                    <span className="flex items-center gap-2">
                      <Users className="h-3.5 w-3.5" />
                      User Group
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">
                {assignType === "specific_user" ? "Search user" : "Search group"}
              </Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  className="pl-8"
                  placeholder={assignType === "specific_user" ? "Type to search users..." : "Type to search groups..."}
                  value={assignValue
                    ? (assignType === "specific_user"
                        ? PLATFORM_USERS.find(u => u.id === assignValue)?.name
                        : PLATFORM_GROUPS.find(g => g.id === assignValue)?.name) ?? ""
                    : assignSearch}
                  onChange={(e) => {
                    setAssignSearch(e.target.value);
                    if (assignValue) setAssignValue("");
                  }}
                  data-testid="input-reassign-search"
                />
                {suggestions.length > 0 && (
                  <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-40 overflow-auto">
                    {suggestions.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className="w-full text-left px-3 py-2 text-sm hover-elevate"
                        onClick={() => { setAssignValue(s.id); setAssignSearch(""); }}
                      >
                        {s.name}
                      </button>
                    ))}
                  </div>
                )}
                {assignSearch.length > 0 && !assignValue && suggestions.length === 0 && (
                  <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg p-2">
                    <p className="text-xs text-muted-foreground">
                      {assignType === "specific_user" ? "No users found" : "No groups found"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowReassignDialog(false)}>Cancel</Button>
            <Button onClick={handleReassign} disabled={!assignValue} data-testid="button-confirm-reassign">
              Reassign
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cancel Document Dialog — email compose */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Cancel document</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-1">
            <p className="text-sm text-muted-foreground">
              Compose the cancellation notice to send to <span className="font-medium text-foreground">{exception?.vendor}</span>. The document will be removed from the processing queue once sent.
            </p>

            <div className="space-y-1.5">
              <Label htmlFor="cancel-subject" className="text-xs text-muted-foreground">Email subject</Label>
              <Input
                id="cancel-subject"
                value={cancelSubject}
                onChange={(e) => setCancelSubject(e.target.value)}
                data-testid="input-cancel-subject"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cancel-body" className="text-xs text-muted-foreground">Message</Label>
              <Textarea
                id="cancel-body"
                rows={8}
                value={cancelBody}
                onChange={(e) => setCancelBody(e.target.value)}
                className="resize-none text-sm"
                data-testid="textarea-cancel-body"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              onClick={handleCancelDocument}
              disabled={!cancelSubject.trim() || !cancelBody.trim()}
              className="gap-2"
              data-testid="button-confirm-cancel-document"
            >
              <Send className="h-4 w-4" />
              Send &amp; cancel document
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
