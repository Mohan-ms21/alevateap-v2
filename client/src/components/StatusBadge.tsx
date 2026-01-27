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
  AlertTriangle,
  PauseCircle,
  Send,
  Ban,
  RotateCcw,
  Sparkles
} from "lucide-react";
import type { InvoiceStatus, StatusContext } from "@/types/invoice";

interface StatusBadgeProps {
  status: InvoiceStatus | string;
  context?: StatusContext | string;
  size?: "default" | "sm" | "lg";
  showContext?: boolean;
}

type ColorScheme = 'red' | 'yellow' | 'green' | 'purple' | 'teal' | 'gray';

const STATUS_COLORS = {
  red: {
    chip: 'bg-[#ff2900] text-white',
  },
  yellow: {
    chip: 'bg-[#ffc600] text-black',
  },
  green: {
    chip: 'bg-[#39b54a] text-white',
  },
  purple: {
    chip: 'bg-[#6b47d7] text-white',
  },
  teal: {
    chip: 'bg-[#049b96] text-white',
  },
  gray: {
    chip: 'bg-slate-500 text-white',
  },
};

type StatusConfig = {
  label: string;
  icon: React.ElementType;
  colorScheme: ColorScheme;
};

const statusConfig: Record<string, StatusConfig> = {
  'received': { 
    label: 'Received', 
    icon: Inbox, 
    colorScheme: 'gray',
  },
  'needs review': { 
    label: 'Needs Review', 
    icon: FileSearch, 
    colorScheme: 'yellow',
  },
  'processing': { 
    label: 'Processing', 
    icon: Sparkles, 
    colorScheme: 'purple',
  },
  'exception': { 
    label: 'Exception', 
    icon: AlertTriangle, 
    colorScheme: 'red',
  },
  'on hold': { 
    label: 'On Hold', 
    icon: PauseCircle, 
    colorScheme: 'yellow',
  },
  'pending approval': { 
    label: 'Pending Approval', 
    icon: Clock, 
    colorScheme: 'teal',
  },
  'approved': { 
    label: 'Approved', 
    icon: CheckCircle2, 
    colorScheme: 'green',
  },
  'posting': { 
    label: 'Posting', 
    icon: Send, 
    colorScheme: 'teal',
  },
  'posted': { 
    label: 'Posted', 
    icon: TrendingUp, 
    colorScheme: 'green',
  },
  'posting error': { 
    label: 'Posting Error', 
    icon: AlertCircle, 
    colorScheme: 'red',
  },
  'paid': { 
    label: 'Paid', 
    icon: Banknote, 
    colorScheme: 'green',
  },
  'rejected': { 
    label: 'Rejected', 
    icon: XCircle, 
    colorScheme: 'red',
  },
  'cancelled': { 
    label: 'Cancelled', 
    icon: Ban, 
    colorScheme: 'gray',
  },
  'reversed': { 
    label: 'Reversed', 
    icon: RotateCcw, 
    colorScheme: 'gray',
  },
  'voided': { 
    label: 'Voided', 
    icon: Ban, 
    colorScheme: 'red',
  },
  'pending': { 
    label: 'Pending', 
    icon: Clock, 
    colorScheme: 'teal',
  },
  'awaiting_gr': { 
    label: 'Awaiting GR', 
    icon: Package, 
    colorScheme: 'yellow',
  },
  'matched': { 
    label: 'Matched', 
    icon: CheckCircle2, 
    colorScheme: 'gray',
  },
};

export default function StatusBadge({ status, context, size = "default", showContext = true }: StatusBadgeProps) {
  const normalizedStatus = status.toLowerCase();
  const config = statusConfig[normalizedStatus] || statusConfig.pending;
  const Icon = config.icon;
  const colors = STATUS_COLORS[config.colorScheme];

  const iconSizes = {
    sm: 'h-2.5 w-2.5',
    default: 'h-3 w-3',
    lg: 'h-3.5 w-3.5'
  };

  // Get contextual icon for sub-status chip based on main status
  const getContextIcon = () => {
    switch (normalizedStatus) {
      case 'exception':
        return <AlertTriangle className="w-2.5 h-2.5 text-[#ff2900] mr-1 flex-shrink-0" />;
      case 'needs review':
        return <AlertCircle className="w-2.5 h-2.5 text-amber-500 mr-1 flex-shrink-0" />;
      case 'processing':
        return <Sparkles className="w-2.5 h-2.5 text-[#6b47d7] mr-1 flex-shrink-0" />;
      case 'on hold':
        return <PauseCircle className="w-2.5 h-2.5 text-yellow-600 mr-1 flex-shrink-0" />;
      default:
        return null;
    }
  };

  if (context && showContext) {
    const ContextIcon = getContextIcon();
    
    return (
      <div 
        className="flex flex-col items-start gap-[1px] min-w-[150px]"
        data-testid={`badge-status-${normalizedStatus}`}
      >
        <div className={`inline-flex items-center gap-1.5 px-2 py-[1px] rounded-md whitespace-nowrap leading-tight ${colors.chip}`}>
          <Icon className="h-2.5 w-2.5" />
          <span className="text-[10px] font-bold uppercase tracking-wide">
            {config.label}
          </span>
        </div>
        <div className="inline-flex items-center px-1.5 py-[0.5px] rounded bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 shadow-sm max-w-full leading-relaxed">
          {ContextIcon}
          <span className="text-[10px] font-medium text-gray-700 dark:text-gray-300 truncate">
            {context}
          </span>
        </div>
      </div>
    );
  }

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5',
    default: 'text-[11px] px-2.5 py-1',
    lg: 'text-xs px-3 py-1.5'
  };

  return (
    <div 
      className={`inline-flex items-center gap-1.5 rounded-md font-bold uppercase tracking-wider ${sizeClasses[size]} ${colors.chip}`}
      data-testid={`badge-status-${normalizedStatus}`}
    >
      <Icon className={iconSizes[size]} />
      <span>{config.label}</span>
    </div>
  );
}

export function StatusBadgeCompact({ status, context }: { status: InvoiceStatus | string; context?: StatusContext | string }) {
  const normalizedStatus = status.toLowerCase();
  const config = statusConfig[normalizedStatus] || statusConfig.pending;
  const Icon = config.icon;
  const colors = STATUS_COLORS[config.colorScheme];

  return (
    <div className="flex items-center gap-2" data-testid={`badge-compact-${normalizedStatus}`}>
      <div className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${colors.chip}`}>
        <Icon className="h-3 w-3" />
        <span>{config.label}</span>
      </div>
      {context && (
        <>
          <span className="text-muted-foreground/40">•</span>
          <span className="text-xs text-muted-foreground truncate max-w-[120px]">{context}</span>
        </>
      )}
    </div>
  );
}
