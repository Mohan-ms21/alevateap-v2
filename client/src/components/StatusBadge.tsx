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
    solid: 'bg-[#ff2900] text-white',
    border: 'border-[#ff2900]',
    splitHeader: 'bg-[#ff2900]',
    splitBody: 'bg-[#fff5f5] text-[#cc2100]',
  },
  yellow: {
    solid: 'bg-[#ffc600] text-black',
    border: 'border-[#ffc600]',
    splitHeader: 'bg-[#ffc600]',
    splitBody: 'bg-[#fffdf0] text-[#8a6b00]',
  },
  green: {
    solid: 'bg-[#39b54a] text-white',
    border: 'border-[#39b54a]',
    splitHeader: 'bg-[#39b54a]',
    splitBody: 'bg-[#ebf9ed] text-[#2a8a38]',
  },
  purple: {
    solid: 'bg-[#6b47d7] text-white',
    border: 'border-[#6b47d7]',
    splitHeader: 'bg-[#6b47d7]',
    splitBody: 'bg-[#f3f0ff] text-[#5639b3]',
  },
  teal: {
    solid: 'bg-[#049b96] text-white',
    border: 'border-[#049b96]',
    splitHeader: 'bg-[#049b96]',
    splitBody: 'bg-[#e6f7f6] text-[#037872]',
  },
  gray: {
    solid: 'bg-slate-500 text-white',
    border: 'border-slate-400',
    splitHeader: 'bg-slate-500',
    splitBody: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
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

  if (context && showContext) {
    const headerTextColor = config.colorScheme === 'yellow' ? 'text-black' : 'text-white';
    
    return (
      <div 
        className={`flex flex-col min-w-[130px] max-w-[160px] rounded-md overflow-hidden border ${colors.border}`}
        data-testid={`badge-status-${normalizedStatus}`}
      >
        <div className={`h-5 flex items-center justify-center gap-1 ${colors.splitHeader} ${headerTextColor}`}>
          <Icon className={iconSizes[size]} />
          <span className="text-[10px] font-bold uppercase tracking-wider">
            {config.label}
          </span>
        </div>
        <div className={`h-6 flex items-center justify-center px-2 ${colors.splitBody}`}>
          <span className="text-[11px] font-medium truncate">
            {context}
          </span>
        </div>
      </div>
    );
  }

  const sizeClasses = {
    sm: 'h-5 text-[10px] px-2',
    default: 'h-6 text-xs px-3',
    lg: 'h-7 text-sm px-3.5'
  };

  return (
    <div 
      className={`inline-flex items-center justify-center gap-1.5 rounded-md font-medium min-w-[80px] ${sizeClasses[size]} ${colors.solid}`}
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
      <div className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-md ${colors.solid}`}>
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
