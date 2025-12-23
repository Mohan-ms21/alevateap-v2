import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, AlertCircle, XCircle, TrendingUp, Banknote, Package } from "lucide-react";

interface StatusBadgeProps {
  status: string;
  size?: "default" | "sm" | "lg";
}

const statusConfig: Record<string, { label: string; icon: React.ElementType; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Pending", icon: Clock, variant: "secondary" },
  awaiting_gr: { label: "Awaiting GR", icon: Package, variant: "outline" },
  matched: { label: "Matched", icon: CheckCircle2, variant: "outline" },
  exception: { label: "Exception", icon: AlertCircle, variant: "destructive" },
  approved: { label: "Approved", icon: CheckCircle2, variant: "default" },
  posted: { label: "Posted", icon: TrendingUp, variant: "default" },
  paid: { label: "Paid", icon: Banknote, variant: "default" },
  rejected: { label: "Rejected", icon: XCircle, variant: "destructive" },
};

export default function StatusBadge({ status, size = "default" }: StatusBadgeProps) {
  const config = statusConfig[status.toLowerCase()] || statusConfig.pending;
  const Icon = config.icon;

  return (
    <Badge variant={config.variant} className="gap-1" data-testid={`badge-status-${status.toLowerCase()}`}>
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}
