import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  FileText,
  X,
  Save,
  AlertCircle,
  DollarSign,
  Calendar,
  Building2,
  User,
} from "lucide-react";
import type { Exception } from "@/components/ExceptionsTable";

interface InvoiceDetailDrawerProps {
  exception: Exception | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (id: string, resolution: string, notes: string) => void;
  errors?: Array<{ type: string; detail: string }>;
}

export default function InvoiceDetailDrawer({
  exception,
  open,
  onOpenChange,
  onSave,
  errors = [],
}: InvoiceDetailDrawerProps) {
  const [notes, setNotes] = useState("");
  const [resolution, setResolution] = useState("");

  if (!exception) return null;

  const handleSave = () => {
    onSave(exception.id, resolution || "manual_fix", notes);
    setNotes("");
    setResolution("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="fixed right-0 top-0 bottom-0 left-auto h-full max-h-full w-full max-w-lg translate-x-0 translate-y-0 rounded-none border-l data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right data-[state=open]:animate-in data-[state=closed]:animate-out sm:rounded-none"
        data-testid="invoice-detail-drawer"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {exception.invoice}
          </DialogTitle>
          <DialogDescription>
            Manual review and fix for {exception.vendor}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-3">
          <div className="space-y-5 pb-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Building2 className="h-3 w-3" /> Supplier
                </p>
                <p className="text-sm font-medium" data-testid="drawer-vendor">{exception.vendor}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <DollarSign className="h-3 w-3" /> Amount
                </p>
                <p className="text-sm font-medium" data-testid="drawer-amount">${exception.amount.toLocaleString()}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> Due Date
                </p>
                <p className="text-sm font-medium" data-testid="drawer-due-date">{exception.dueDate}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <User className="h-3 w-3" /> Assigned To
                </p>
                <p className="text-sm font-medium" data-testid="drawer-assigned-to">{exception.assignedTo || "Unassigned"}</p>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-destructive" />
                Errors on this Document
              </h4>
              <div className="space-y-2" data-testid="drawer-errors-list">
                {errors.length > 0 ? (
                  errors.map((err, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2 text-sm px-3 py-2 rounded-md bg-destructive/5 border border-destructive/20"
                      data-testid={`drawer-error-${i}`}
                    >
                      <X className="h-3.5 w-3.5 text-destructive mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="font-medium">{err.type}</span>
                        {err.detail && <span className="text-muted-foreground ml-1">({err.detail})</span>}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex items-start gap-2 text-sm px-3 py-2 rounded-md bg-destructive/5 border border-destructive/20">
                    <X className="h-3.5 w-3.5 text-destructive mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-medium">{exception.type}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {exception.affectedLines && exception.affectedLines.length > 0 && (
              <>
                <Separator />
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold">Affected Line Items</h4>
                  <div className="space-y-1.5">
                    {exception.affectedLines.map(line => (
                      <div key={line.lineNumber} className="flex items-center justify-between text-sm px-3 py-1.5 rounded-md bg-muted/50" data-testid={`drawer-line-${line.lineNumber}`}>
                        <span className="text-muted-foreground">Line {line.lineNumber}: {line.description}</span>
                        <span className="font-medium">${line.amount.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {exception.duplicateMatch && (
              <>
                <Separator />
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold">Duplicate Match</h4>
                  <div className="flex items-center justify-between text-sm px-3 py-2 rounded-md bg-muted/50" data-testid="drawer-duplicate-match">
                    <div>
                      <span className="font-medium">{exception.duplicateMatch.invoiceNumber}</span>
                      <span className="text-muted-foreground ml-2">${exception.duplicateMatch.amount.toLocaleString()}</span>
                    </div>
                    <Badge variant="outline">{exception.duplicateMatch.status}</Badge>
                  </div>
                </div>
              </>
            )}

            <Separator />

            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="resolution-type">Resolution Action</Label>
                <Input
                  id="resolution-type"
                  placeholder="e.g., Corrected GL coding, Updated PO..."
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  data-testid="input-resolution"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Describe the fix applied..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="resize-none"
                  data-testid="input-notes"
                />
              </div>
            </div>
          </div>
        </ScrollArea>

        <div className="flex items-center gap-3 pt-4 border-t">
          <Button onClick={handleSave} className="flex-1" data-testid="button-save-fix">
            <Save className="h-4 w-4 mr-2" />
            Save Fix
          </Button>
          <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel-fix">
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
