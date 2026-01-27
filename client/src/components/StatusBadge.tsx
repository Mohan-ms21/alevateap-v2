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
  showSubStatusOnly?: boolean;
  onContextClick?: () => void;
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

type Severity = 'high' | 'medium' | 'low';

const SEVERITY_COLORS = {
  high: {
    border: 'border-red-400 dark:border-red-500',
    text: 'text-red-700 dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-950/30',
    iconColor: 'text-red-500',
  },
  medium: {
    border: 'border-amber-400 dark:border-amber-500',
    text: 'text-amber-700 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/30',
    iconColor: 'text-amber-500',
  },
  low: {
    border: 'border-slate-300 dark:border-slate-500',
    text: 'text-slate-700 dark:text-slate-300',
    bg: 'bg-white dark:bg-slate-900',
    iconColor: 'text-slate-500',
  },
};

const ISSUE_SEVERITY: Record<string, Severity> = {
  'Price Variance': 'high',
  'Quantity Variance': 'high',
  'Tax Variance': 'medium',
  'Missing PO': 'high',
  'Missing GL Account': 'medium',
  'Missing Cost Center': 'medium',
  'Missing Tax Code': 'low',
  'Missing Contract': 'medium',
  'Missing Goods Receipt': 'medium',
  'Duplicate Detected': 'high',
  'Date Logic Error': 'high',
  'UOM Mismatch': 'medium',
  'Zero Value': 'high',
  'Period Closed': 'medium',
  'Vendor Blocked': 'high',
  'Account Locked': 'medium',
  'Awaiting GR': 'low',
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

export default function StatusBadge({ status, context, size = "default", showContext = true, showSubStatusOnly = false, onContextClick }: StatusBadgeProps) {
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
        return <AlertTriangle className="w-3.5 h-3.5 text-[#ff2900] mr-1.5 flex-shrink-0" />;
      case 'needs review':
        return <AlertCircle className="w-3.5 h-3.5 text-amber-500 mr-1.5 flex-shrink-0" />;
      case 'processing':
        return <Sparkles className="w-3.5 h-3.5 text-[#6b47d7] mr-1.5 flex-shrink-0" />;
      case 'on hold':
        return <PauseCircle className="w-3.5 h-3.5 text-yellow-600 mr-1.5 flex-shrink-0" />;
      default:
        return null;
    }
  };

  // Sub-Status Only Mode: Just show the issue pill without the main status chip
  if (showSubStatusOnly && context) {
    const severity = ISSUE_SEVERITY[context] || 'low';
    const severityColors = SEVERITY_COLORS[severity];
    
    return (
      <div 
        className={`inline-flex items-center px-2.5 py-1 text-[11px] font-semibold border rounded-md shadow-sm cursor-pointer transition-colors ${severityColors.bg} ${severityColors.border} ${severityColors.text}`}
        title={`${context} (${severity} severity)`}
        onClick={onContextClick}
        data-testid={`badge-substatus-${normalizedStatus}`}
        data-severity={severity}
      >
        <AlertTriangle className={`w-3.5 h-3.5 mr-1.5 flex-shrink-0 ${severityColors.iconColor}`} />
        <span className="truncate max-w-[120px]">{context}</span>
      </div>
    );
  }

  if (context && showContext) {
    const ContextIcon = getContextIcon();
    
    // Stacked Badge: wider container for sub-status text, left-aligned
    return (
      <div 
        className="flex flex-col items-start min-w-[140px] max-w-[160px]"
        data-testid={`badge-status-${normalizedStatus}`}
      >
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide leading-none rounded-md whitespace-nowrap shadow-sm ${colors.chip}`}>
          <Icon className="w-3.5 h-3.5" />
          <span>{config.label}</span>
        </div>
        <div 
          className="inline-flex items-center px-2 py-0.5 mt-0.5 text-[11px] font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm truncate max-w-full cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800 hover:border-gray-400 dark:hover:border-slate-500 transition-colors"
          title={context}
          onClick={onContextClick}
          data-testid="button-context-action"
        >
          {ContextIcon}
          <span className="truncate">{context}</span>
        </div>
      </div>
    );
  }

  // Single Pill: compact width, centered text
  return (
    <div 
      className="inline-flex min-w-[100px]"
      data-testid={`badge-status-${normalizedStatus}`}
    >
      <div 
        className={`inline-flex items-center justify-center gap-1.5 px-3 py-1 w-full text-[11px] font-bold uppercase tracking-wide leading-none rounded-md whitespace-nowrap shadow-sm ${colors.chip}`}
      >
        <Icon className="w-3.5 h-3.5" />
        <span>{config.label}</span>
      </div>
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
