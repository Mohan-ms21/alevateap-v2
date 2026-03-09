import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Lock, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface RequestERPChangeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entityType: string;
  entityId: string;
}

export function RequestERPChangeModal({
  open,
  onOpenChange,
  entityType,
  entityId,
}: RequestERPChangeModalProps) {
  const { toast } = useToast();
  const [changeType, setChangeType] = useState("update");
  const [description, setDescription] = useState("");
  const [urgency, setUrgency] = useState("medium");
  const [invoicesAffected, setInvoicesAffected] = useState("");
  const [emailNotification, setEmailNotification] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!description.trim()) return;
    setIsSubmitting(true);
    setTimeout(() => {
      toast({
        title: "ERP change request submitted",
        description: `Your ${changeType} request for ${entityType} ${entityId} has been submitted.`,
      });
      setIsSubmitting(false);
      setChangeType("update");
      setDescription("");
      setUrgency("medium");
      setInvoicesAffected("");
      setEmailNotification(true);
      onOpenChange(false);
    }, 300);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]" data-testid="modal-request-erp-change">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#FA1468]" />
            Request ERP Change
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            Submit a change request for {entityType} <span className="font-mono font-medium">{entityId}</span>
          </p>
        </DialogHeader>

        <div className="space-y-5 py-2">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Change Type</Label>
            <RadioGroup value={changeType} onValueChange={setChangeType} className="grid grid-cols-2 gap-2" data-testid="radio-change-type">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="update" id="change-update" />
                <Label htmlFor="change-update" className="text-sm font-normal cursor-pointer">Update existing</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="new" id="change-new" />
                <Label htmlFor="change-new" className="text-sm font-normal cursor-pointer">Request new</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="deactivate" id="change-deactivate" />
                <Label htmlFor="change-deactivate" className="text-sm font-normal cursor-pointer">Deactivate/block</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="other" id="change-other" />
                <Label htmlFor="change-other" className="text-sm font-normal cursor-pointer">Other</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="erp-description" className="text-sm font-medium">
              Description <span className="text-[#E53935]">*</span>
            </Label>
            <Textarea
              id="erp-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the change needed..."
              className="resize-none"
              rows={3}
              data-testid="input-description"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Urgency</Label>
            <RadioGroup value={urgency} onValueChange={setUrgency} className="flex gap-4" data-testid="radio-urgency">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="low" id="urgency-low" />
                <Label htmlFor="urgency-low" className="text-sm font-normal cursor-pointer">Low</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="medium" id="urgency-medium" />
                <Label htmlFor="urgency-medium" className="text-sm font-normal cursor-pointer">Medium</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="high" id="urgency-high" />
                <Label htmlFor="urgency-high" className="text-sm font-normal cursor-pointer">High</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="erp-invoices" className="text-sm font-medium">Invoices Affected (optional)</Label>
            <Textarea
              id="erp-invoices"
              value={invoicesAffected}
              onChange={(e) => setInvoicesAffected(e.target.value)}
              placeholder="List invoice numbers affected by this change..."
              className="resize-none"
              rows={2}
              data-testid="input-invoices-affected"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="erp-email"
              checked={emailNotification}
              onCheckedChange={(checked) => setEmailNotification(checked === true)}
              data-testid="checkbox-email-notification"
            />
            <Label htmlFor="erp-email" className="text-sm font-normal cursor-pointer">
              Send email notification to ERP admin team
            </Label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel-erp-change">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!description.trim() || isSubmitting}
            data-testid="button-submit-erp-change"
          >
            <Send className="h-4 w-4 mr-1.5" />
            Submit Request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
