import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  XCircle, 
  TrendingUp, 
  Banknote, 
  Package,
  Inbox,
  FileSearch,
  Cog,
  AlertTriangle,
  PauseCircle,
  UserCheck,
  Send,
  Ban,
  RotateCcw
} from "lucide-react";
import type { InvoiceStatus, StatusContext } from "@/types/invoice";

interface StatusBadgeProps {
  status: InvoiceStatus | string;
  context?: StatusContext | string;
  size?: "default" | "sm" | "lg";
  showContext?: boolean;
}

type StatusConfig = {
  label: string;
  icon: React.ElementType;
  bgClass: string;
  textClass: string;
  borderClass: string;
};

const statusConfig: Record<string, StatusConfig> = {
  'received': { 
    label: 'Received', 
    icon: Inbox, 
    bgClass: 'bg-slate-200 dark:bg-slate-700',
    textClass: 'text-slate-800 dark:text-slate-200',
    borderClass: 'border-slate-300 dark:border-slate-600'
  },
  'needs review': { 
    label: 'Needs Review', 
    icon: FileSearch, 
    bgClass: 'bg-amber-100 dark:bg-amber-900/50',
    textClass: 'text-amber-800 dark:text-amber-300',
    borderClass: 'border-amber-300 dark:border-amber-700'
  },
  'processing': { 
    label: 'Processing', 
    icon: Cog, 
    bgClass: 'bg-blue-100 dark:bg-blue-900/50',
    textClass: 'text-blue-800 dark:text-blue-300',
    borderClass: 'border-blue-300 dark:border-blue-700'
  },
  'exception': { 
    label: 'Exception', 
    icon: AlertTriangle, 
    bgClass: 'bg-rose-500 dark:bg-rose-600',
    textClass: 'text-white dark:text-white',
    borderClass: 'border-rose-600 dark:border-rose-500'
  },
  'on hold': { 
    label: 'On Hold', 
    icon: PauseCircle, 
    bgClass: 'bg-orange-100 dark:bg-orange-900/50',
    textClass: 'text-orange-800 dark:text-orange-300',
    borderClass: 'border-orange-300 dark:border-orange-700'
  },
  'pending approval': { 
    label: 'Pending Approval', 
    icon: Clock, 
    bgClass: 'bg-violet-100 dark:bg-violet-900/50',
    textClass: 'text-violet-800 dark:text-violet-300',
    borderClass: 'border-violet-300 dark:border-violet-700'
  },
  'approved': { 
    label: 'Approved', 
    icon: CheckCircle2, 
    bgClass: 'bg-emerald-500 dark:bg-emerald-600',
    textClass: 'text-white dark:text-white',
    borderClass: 'border-emerald-600 dark:border-emerald-500'
  },
  'posting': { 
    label: 'Posting', 
    icon: Send, 
    bgClass: 'bg-cyan-100 dark:bg-cyan-900/50',
    textClass: 'text-cyan-800 dark:text-cyan-300',
    borderClass: 'border-cyan-300 dark:border-cyan-700'
  },
  'posted': { 
    label: 'Posted', 
    icon: TrendingUp, 
    bgClass: 'bg-pink-500 dark:bg-pink-600',
    textClass: 'text-white dark:text-white',
    borderClass: 'border-pink-600 dark:border-pink-500'
  },
  'posting error': { 
    label: 'Posting Error', 
    icon: AlertCircle, 
    bgClass: 'bg-rose-100 dark:bg-rose-900/50',
    textClass: 'text-rose-800 dark:text-rose-300',
    borderClass: 'border-rose-300 dark:border-rose-700'
  },
  'paid': { 
    label: 'Paid', 
    icon: Banknote, 
    bgClass: 'bg-green-500 dark:bg-green-600',
    textClass: 'text-white dark:text-white',
    borderClass: 'border-green-600 dark:border-green-500'
  },
  'rejected': { 
    label: 'Rejected', 
    icon: XCircle, 
    bgClass: 'bg-red-500 dark:bg-red-600',
    textClass: 'text-white dark:text-white',
    borderClass: 'border-red-600 dark:border-red-500'
  },
  'cancelled': { 
    label: 'Cancelled', 
    icon: Ban, 
    bgClass: 'bg-gray-200 dark:bg-gray-700',
    textClass: 'text-gray-700 dark:text-gray-300',
    borderClass: 'border-gray-300 dark:border-gray-600'
  },
  'reversed': { 
    label: 'Reversed', 
    icon: RotateCcw, 
    bgClass: 'bg-gray-200 dark:bg-gray-700',
    textClass: 'text-gray-700 dark:text-gray-300',
    borderClass: 'border-gray-300 dark:border-gray-600'
  },
  'pending': { 
    label: 'Pending', 
    icon: Clock, 
    bgClass: 'bg-slate-200 dark:bg-slate-700',
    textClass: 'text-slate-800 dark:text-slate-200',
    borderClass: 'border-slate-300 dark:border-slate-600'
  },
  'awaiting_gr': { 
    label: 'Awaiting GR', 
    icon: Package, 
    bgClass: 'bg-amber-100 dark:bg-amber-900/50',
    textClass: 'text-amber-800 dark:text-amber-300',
    borderClass: 'border-amber-300 dark:border-amber-700'
  },
  'matched': { 
    label: 'Matched', 
    icon: CheckCircle2, 
    bgClass: 'bg-slate-200 dark:bg-slate-700',
    textClass: 'text-slate-800 dark:text-slate-200',
    borderClass: 'border-slate-300 dark:border-slate-600'
  },
};

const contextColorMap: Record<string, string> = {
  'duplicate detected': 'text-amber-600 dark:text-amber-400',
  'date logic error': 'text-amber-600 dark:text-amber-400',
  'invalid currency': 'text-amber-600 dark:text-amber-400',
  'uom mismatch': 'text-amber-600 dark:text-amber-400',
  'total amount mismatch': 'text-amber-600 dark:text-amber-400',
  'invalid po format': 'text-amber-600 dark:text-amber-400',
  'invalid tax id': 'text-amber-600 dark:text-amber-400',
  'missing mandatory data': 'text-amber-600 dark:text-amber-400',
  'low confidence prediction': 'text-amber-600 dark:text-amber-400',
  'price variance': 'text-red-600 dark:text-red-400',
  'quantity variance': 'text-red-600 dark:text-red-400',
  'tax variance': 'text-red-600 dark:text-red-400',
  'unplanned freight': 'text-red-600 dark:text-red-400',
  'unexpected line': 'text-red-600 dark:text-red-400',
  'missing gl account': 'text-red-600 dark:text-red-400',
  'missing cost center': 'text-red-600 dark:text-red-400',
  'missing po': 'text-red-600 dark:text-red-400',
  'awaiting gr': 'text-orange-600 dark:text-orange-400',
  'payment block': 'text-orange-600 dark:text-orange-400',
  'vendor investigation': 'text-orange-600 dark:text-orange-400',
  'internal inquiry': 'text-orange-600 dark:text-orange-400',
  'awaiting credit note': 'text-orange-600 dark:text-orange-400',
  'disputed': 'text-orange-600 dark:text-orange-400',
  'with buyer': 'text-violet-600 dark:text-violet-400',
  'with requisitioner': 'text-violet-600 dark:text-violet-400',
  'with mdm specialist': 'text-violet-600 dark:text-violet-400',
  'with cost center owner': 'text-violet-600 dark:text-violet-400',
  'with project manager': 'text-violet-600 dark:text-violet-400',
  'with cfo': 'text-violet-600 dark:text-violet-400',
  'auto-approved': 'text-emerald-600 dark:text-emerald-400',
  'manually approved': 'text-emerald-600 dark:text-emerald-400',
  'syncing...': 'text-cyan-600 dark:text-cyan-400',
  'success': 'text-teal-600 dark:text-teal-400',
  'payment blocked': 'text-orange-600 dark:text-orange-400',
  'period closed': 'text-rose-600 dark:text-rose-400',
  'vendor blocked': 'text-rose-600 dark:text-rose-400',
  'full payment': 'text-green-600 dark:text-green-400',
  'partial payment': 'text-green-600 dark:text-green-400',
  'returned to vendor': 'text-red-600 dark:text-red-400',
  'internal reject': 'text-red-600 dark:text-red-400',
  'duplicate': 'text-gray-600 dark:text-gray-400',
  'entry mistake': 'text-gray-600 dark:text-gray-400',
  'new': 'text-slate-600 dark:text-slate-400',
  'capture low confidence': 'text-slate-600 dark:text-slate-400',
  'business rules': 'text-blue-600 dark:text-blue-400',
  'ai coding': 'text-blue-600 dark:text-blue-400',
  'ai agent active': 'text-blue-600 dark:text-blue-400',
};

export default function StatusBadge({ status, context, size = "default", showContext = true }: StatusBadgeProps) {
  const normalizedStatus = status.toLowerCase();
  const config = statusConfig[normalizedStatus] || statusConfig.pending;
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    default: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3 py-1.5'
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    default: 'h-3.5 w-3.5',
    lg: 'h-4 w-4'
  };

  const contextColorClass = context 
    ? contextColorMap[context.toLowerCase()] || 'text-muted-foreground' 
    : 'text-muted-foreground';

  if (context && showContext) {
    return (
      <div className="flex flex-col items-start gap-1" data-testid={`badge-status-${normalizedStatus}`}>
        <Badge 
          variant="outline" 
          className={`gap-1.5 ${sizeClasses[size]} ${config.bgClass} ${config.textClass} ${config.borderClass} font-medium`}
        >
          <Icon className={iconSizes[size]} />
          {config.label}
        </Badge>
        <Badge 
          variant="outline" 
          className={`text-[10px] px-2 py-0.5 ${contextColorClass} bg-muted/50 border-muted-foreground/20`}
        >
          {context}
        </Badge>
      </div>
    );
  }

  return (
    <Badge 
      variant="outline" 
      className={`gap-1.5 ${sizeClasses[size]} ${config.bgClass} ${config.textClass} ${config.borderClass} font-medium`}
      data-testid={`badge-status-${normalizedStatus}`}
    >
      <Icon className={iconSizes[size]} />
      {config.label}
    </Badge>
  );
}

export function StatusBadgeCompact({ status, context }: { status: InvoiceStatus | string; context?: StatusContext | string }) {
  const normalizedStatus = status.toLowerCase();
  const config = statusConfig[normalizedStatus] || statusConfig.pending;
  const Icon = config.icon;
  
  const contextColorClass = context 
    ? contextColorMap[context.toLowerCase()] || 'text-muted-foreground' 
    : 'text-muted-foreground';

  return (
    <div className="flex items-center gap-2" data-testid={`badge-compact-${normalizedStatus}`}>
      <div className={`flex items-center gap-1.5 text-xs font-medium ${config.textClass}`}>
        <Icon className="h-3.5 w-3.5" />
        <span>{config.label}</span>
      </div>
      {context && (
        <>
          <span className="text-muted-foreground/40">•</span>
          <span className={`text-xs ${contextColorClass}`}>{context}</span>
        </>
      )}
    </div>
  );
}
