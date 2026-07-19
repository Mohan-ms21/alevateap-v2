import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Zap, Clock, Brain, CheckCircle, AlertTriangle,
  Sparkles, Eye, Bot, Target, TrendingUp, Layers,
  SkipForward, HandHelping,
  X, ArrowRight, Pencil, ExternalLink,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import type { Exception } from "@/components/ExceptionsTable";
import InvoiceDetailDrawer from "./InvoiceDetailDrawer";
import AgentResolutionModal from "./AgentResolutionModal";

interface AgentCockpitViewProps {
  exceptions: Exception[];
  onResolve?: (id: string, resolution: string, notes: string) => void;
  onReassign?: (id: string, newAssignee: string) => void;
}

interface ClusterGroup {
  id: string;
  type: string;
  vendor: string;
  count: number;
  totalAmount: number;
  confidence: number;
  reasoning: string;
  primaryAction: string;
  primaryActionLabel: string;
  exceptions: Exception[];
}

interface FocusItem {
  exception: Exception;
  errors: Array<{ type: string; detail: string }>;
  aiReasoning: string;
  aiSuggestion: string;
  confidenceScore: number;
  suggestedResolution: string;
}

export default function AgentCockpitView({ exceptions, onResolve, onReassign }: AgentCockpitViewProps) {
  const { toast } = useToast();
  const [resolvedClusters, setResolvedClusters] = useState<Set<string>>(new Set());
  const [resolvedFocus, setResolvedFocus] = useState<Set<string>>(new Set());
  const [currentFocusIndex, setCurrentFocusIndex] = useState(0);
  const [throughputValue, setThroughputValue] = useState(45);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerException, setDrawerException] = useState<Exception | null>(null);
  const [drawerErrors, setDrawerErrors] = useState<Array<{ type: string; detail: string }>>([]);
  const [expandedCluster, setExpandedCluster] = useState<string | null>(null);
  const [clusterSelections, setClusterSelections] = useState<Record<string, Set<string>>>({});
  const [teacherModal, setTeacherModal] = useState<{ vendor: string; rule: string } | null>(null);
  const [resolutionModalOpen, setResolutionModalOpen] = useState(false);
  const [resolutionFocusItem, setResolutionFocusItem] = useState<typeof focusItems[0] | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setThroughputValue(prev => {
        const delta = (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 3 + 1);
        return Math.max(30, Math.min(60, prev + delta));
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const clusters: ClusterGroup[] = useMemo(() => {
    const grouped: Record<string, Exception[]> = {};
    exceptions.forEach(exc => {
      const key = `${exc.type}__${exc.vendor}`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(exc);
    });

    return Object.entries(grouped)
      .filter(([, excs]) => excs.length >= 2)
      .map(([key, excs]) => {
        const [type, vendor] = key.split("__");
        const totalAmount = excs.reduce((s, e) => s + e.amount, 0);

        let reasoning = "";
        let primaryAction = "";
        let primaryActionLabel = "";
        let confidence = 87;

        if (type === "Tax Variance") {
          reasoning = `Detected small tax differences (<$2.00) across ${excs.length} documents. Consistent with past acceptances for '${vendor}'.`;
          primaryAction = "accept_variance_pay";
          primaryActionLabel = `Accept Variance & Pay`;
          confidence = 94;
        } else if (type === "Price Variance") {
          reasoning = `Supplier is billing amounts above PO price. Detected on ${excs.length} documents from '${vendor}'. Credit note request recommended.`;
          primaryAction = "request_credit_notes";
          primaryActionLabel = `Request Credit Notes (Bulk)`;
          confidence = 91;
        } else if (type === "Duplicate Detected") {
          reasoning = `Exact match on Amount and Document Date found in history. ${excs.length} submissions flagged as duplicates.`;
          primaryAction = "block_reject";
          primaryActionLabel = `Block & Reject`;
          confidence = 96;
        } else if (type === "Missing PO" || type === "Missing Header PO Reference") {
          reasoning = `${excs.length} documents from '${vendor}' have no matching Purchase Order. Pattern suggests a blanket PO may be needed.`;
          primaryAction = "route_procurement";
          primaryActionLabel = `Route to Procurement`;
          confidence = 88;
        } else if (type === "Quantity Variance") {
          reasoning = `Quantities invoiced differ from GR quantities across ${excs.length} documents. Warehouse confirmation needed.`;
          primaryAction = "send_gr_confirmation";
          primaryActionLabel = `Email Warehouse`;
          confidence = 85;
        } else if (type === "Missing GL Account") {
          reasoning = `${excs.length} documents missing GL Account assignment. Historical coding patterns suggest predictable account mapping.`;
          primaryAction = "apply_predicted_gl";
          primaryActionLabel = `Apply GL Codes & Approve`;
          confidence = 82;
        } else if (type === "Date Logic Error" || type === "Date Out of Range") {
          reasoning = `${excs.length} documents have date anomalies (future dates or closed periods). Dates need correction before posting.`;
          primaryAction = "correct_dates";
          primaryActionLabel = `Correct Dates & Reprocess`;
          confidence = 78;
        } else {
          reasoning = `${excs.length} documents from '${vendor}' share the same exception type '${type}'. Batch resolution recommended.`;
          primaryAction = "batch_resolve";
          primaryActionLabel = `Resolve All`;
          confidence = 80;
        }

        return {
          id: key,
          type,
          vendor,
          count: excs.length,
          totalAmount,
          confidence,
          reasoning,
          primaryAction,
          primaryActionLabel,
          exceptions: excs,
        };
      })
      .sort((a, b) => b.count - a.count || b.totalAmount - a.totalAmount);
  }, [exceptions]);

  const enrichedClusters: ClusterGroup[] = useMemo(() => {
    const result = [...clusters];
    const existingTypes = new Set(clusters.map(c => `${c.type}__${c.vendor}`));
    if (!existingTypes.has("Tax Variance__Staples")) {
      result.push({
        id: "synthetic__tax_minor",
        type: "Tax Variance",
        vendor: "Staples",
        count: 4,
        totalAmount: 1240,
        confidence: 94,
        reasoning: "Detected small tax differences (<$2.00) across 4 documents from Staples and Uber. Consistent with past acceptances.",
        primaryAction: "accept_variance_pay",
        primaryActionLabel: "Accept Variance & Pay",
        exceptions: [
          { id: "syn-tax-1", invoice: "INV-STL-8821", vendor: "Staples", amount: 312, type: "Tax Variance", status: "Exception" as const, priority: "Medium" as const, assignee: "Agent", assignedTo: null, daysOpen: 14, dueDate: "2026-02-11", entity: "US-01", receivedDate: "2026-01-28" } as Exception,
          { id: "syn-tax-2", invoice: "INV-STL-8834", vendor: "Staples", amount: 289, type: "Tax Variance", status: "Exception" as const, priority: "Medium" as const, assignee: "Agent", assignedTo: null, daysOpen: 12, dueDate: "2026-02-13", entity: "US-01", receivedDate: "2026-01-30" } as Exception,
          { id: "syn-tax-3", invoice: "INV-UBR-4401", vendor: "Uber", amount: 345, type: "Tax Variance", status: "Exception" as const, priority: "Low" as const, assignee: "Agent", assignedTo: null, daysOpen: 10, dueDate: "2026-02-14", entity: "US-02", receivedDate: "2026-02-01" } as Exception,
          { id: "syn-tax-4", invoice: "INV-UBR-4415", vendor: "Uber", amount: 294, type: "Tax Variance", status: "Exception" as const, priority: "Low" as const, assignee: "Agent", assignedTo: null, daysOpen: 8, dueDate: "2026-02-16", entity: "US-02", receivedDate: "2026-02-03" } as Exception,
        ],
      });
    }
    if (!existingTypes.has("Price Variance__Uline Industrial")) {
      result.push({
        id: "synthetic__price_overcharge",
        type: "Price Variance",
        vendor: "Uline Industrial",
        count: 3,
        totalAmount: 8750,
        confidence: 91,
        reasoning: "Supplier is billing $50/unit, but PO is $45/unit. Detected on 3 documents from Uline Industrial. Credit note request recommended.",
        primaryAction: "request_credit_notes",
        primaryActionLabel: "Request Credit Notes (Bulk)",
        exceptions: [
          { id: "syn-price-1", invoice: "INV-ULN-7720", vendor: "Uline Industrial", amount: 3200, type: "Price Variance", status: "Exception" as const, priority: "High" as const, assignee: "Agent", assignedTo: null, daysOpen: 17, dueDate: "2026-02-08", entity: "US-01", receivedDate: "2026-01-25" } as Exception,
          { id: "syn-price-2", invoice: "INV-ULN-7735", vendor: "Uline Industrial", amount: 2850, type: "Price Variance", status: "Exception" as const, priority: "High" as const, assignee: "Agent", assignedTo: null, daysOpen: 14, dueDate: "2026-02-11", entity: "US-01", receivedDate: "2026-01-28" } as Exception,
          { id: "syn-price-3", invoice: "INV-ULN-7748", vendor: "Uline Industrial", amount: 2700, type: "Price Variance", status: "Exception" as const, priority: "Medium" as const, assignee: "Agent", assignedTo: null, daysOpen: 9, dueDate: "2026-02-15", entity: "US-02", receivedDate: "2026-02-02" } as Exception,
        ],
      });
    }
    if (!existingTypes.has("Duplicate Detected__Cloud Services")) {
      result.push({
        id: "synthetic__duplicate_block",
        type: "Duplicate Detected",
        vendor: "Cloud Services",
        count: 2,
        totalAmount: 6400,
        confidence: 97,
        reasoning: "Exact match on Amount and Document Date found in history. High probability of duplicate payment if processed.",
        primaryAction: "block_reject",
        primaryActionLabel: "Block & Reject",
        exceptions: [
          { id: "syn-dup-1", invoice: "INV-CLD-5501", vendor: "Cloud Services", amount: 3200, type: "Duplicate Detected", status: "Exception" as const, priority: "Critical" as const, assignee: "Agent", assignedTo: null, daysOpen: 22, dueDate: "2026-02-05", entity: "US-01", receivedDate: "2026-01-20" } as Exception,
          { id: "syn-dup-2", invoice: "INV-CLD-5502", vendor: "Cloud Services", amount: 3200, type: "Duplicate Detected", status: "Exception" as const, priority: "Critical" as const, assignee: "Agent", assignedTo: null, daysOpen: 22, dueDate: "2026-02-05", entity: "US-01", receivedDate: "2026-01-20" } as Exception,
        ],
      });
    }
    return result;
  }, [clusters]);

  const focusItems: FocusItem[] = useMemo(() => {
    const clusteredIds = new Set<string>();
    enrichedClusters.forEach(c => c.exceptions.forEach(e => clusteredIds.add(e.id)));

    const invoiceGroups: Record<string, Exception[]> = {};
    exceptions.forEach(exc => {
      if (clusteredIds.has(exc.id) || resolvedFocus.has(exc.id)) return;
      if (!invoiceGroups[exc.invoice]) invoiceGroups[exc.invoice] = [];
      invoiceGroups[exc.invoice].push(exc);
    });

    const items: FocusItem[] = [];
    Object.entries(invoiceGroups).forEach(([, excs]) => {
      const primary = excs[0];
      const errors = excs.map(e => {
        let detail = "";
        if (e.type === "Price Variance") detail = `+$${Math.round(e.amount * 0.03).toLocaleString()}`;
        else if (e.type === "Missing PO" || e.type === "Missing Header PO Reference") detail = "No PO reference";
        else if (e.type === "Quantity Variance") detail = "Qty mismatch";
        else if (e.type === "Tax Variance") detail = "Rate difference";
        else if (e.type === "Missing GL Account") detail = `${e.affectedLines?.length || 1} lines`;
        else if (e.type === "Missing Cost Center") detail = "No CC assigned";
        else if (e.type === "Date Logic Error" || e.type === "Date Out of Range") detail = e.problematicValue || "Invalid date";
        else if (e.type === "Supplier Blocked") detail = "Payment blocked";
        else if (e.type === "Period Closed") detail = "Posting period closed";
        else if (e.type === "Awaiting GR") detail = `${e.daysOpen}d waiting`;
        else if (e.type === "Duplicate Detected") detail = e.duplicateMatch?.invoiceNumber || "Match found";
        return { type: e.type, detail };
      });

      let aiReasoning = "";
      let aiSuggestion = "";
      let confidenceScore = 55;
      let suggestedResolution = "manual_review";

      if (excs.length > 1) {
        aiReasoning = `Agent has analyzed ${excs.length} errors and proposes a composite fix. Review the combined proposal for accuracy.`;
        aiSuggestion = excs.map(e => "Fix " + e.type).join(" + ");
        confidenceScore = 65;
      } else if (primary.type === "Supplier Blocked") {
        aiReasoning = `Supplier '${primary.vendor}' has a payment block in ERP. Last 3 documents from this supplier were processed after block removal.`;
        aiSuggestion = "Escalate to Supplier Management for block review.";
        confidenceScore = 58;
        suggestedResolution = "escalate_vendor_mgmt";
      } else if (primary.type === "Period Closed") {
        aiReasoning = `Posting period closed. Amount $${primary.amount.toLocaleString()} needs reposting to the current open period.`;
        aiSuggestion = "Repost to current open period with date adjustment.";
        confidenceScore = 80;
        suggestedResolution = "repost_next_period";
      } else if (primary.type === "Missing Cost Center") {
        aiReasoning = `Cost center not assigned. Supplier '${primary.vendor}' documents are typically coded to CC-4200 (Marketing). Last 8 documents used this cost center.`;
        aiSuggestion = "Apply cost center CC-4200 (Marketing) based on history.";
        confidenceScore = 78;
        suggestedResolution = "apply_predicted_coding";
      } else if (primary.type === "Awaiting GR") {
        aiReasoning = `Goods Receipt not posted. Warehouse has an average GR delay of 2.3 days. This item is ${primary.daysOpen} days old.`;
        aiSuggestion = "Send automated GR reminder to warehouse team.";
        confidenceScore = 68;
        suggestedResolution = "send_gr_reminder";
      } else {
        aiReasoning = `Exception '${primary.type}' for supplier '${primary.vendor}'. Amount: $${primary.amount.toLocaleString()}. Open for ${primary.daysOpen} day(s). Requires human judgment.`;
        aiSuggestion = "Review details and determine appropriate resolution.";
        confidenceScore = 45;
      }

      items.push({ exception: primary, errors, aiReasoning, aiSuggestion, confidenceScore, suggestedResolution });
    });

    return items.sort((a, b) => {
      if (a.errors.length !== b.errors.length) return b.errors.length - a.errors.length;
      return b.exception.daysOpen - a.exception.daysOpen;
    });
  }, [exceptions, enrichedClusters, resolvedFocus]);

  const currentFocus = focusItems[currentFocusIndex];

  const activeClusters = enrichedClusters.filter(c => !resolvedClusters.has(c.id));
  const resolvedCount = resolvedClusters.size * 3 + resolvedFocus.size;

  const bottleneck = useMemo(() => {
    const typeCounts: Record<string, number> = {};
    exceptions.forEach(e => {
      typeCounts[e.type] = (typeCounts[e.type] || 0) + 1;
    });
    let maxType = "";
    let maxCount = 0;
    Object.entries(typeCounts).forEach(([type, count]) => {
      if (count > maxCount) { maxType = type; maxCount = count; }
    });
    const pct = exceptions.length > 0 ? Math.round((maxCount / exceptions.length) * 100) : 0;
    return { type: maxType, count: maxCount, pct };
  }, [exceptions]);

  const timeSavedHours = useMemo(() => {
    return (exceptions.length * 0.28 + resolvedClusters.size * 1.2).toFixed(1);
  }, [exceptions.length, resolvedClusters.size]);

  const getConfidenceColor = (score: number) => {
    if (score >= 85) return "text-green-600 dark:text-green-400";
    if (score >= 70) return "text-amber-600 dark:text-amber-400";
    return "text-orange-600 dark:text-orange-400";
  };

  const getConfidenceBg = (score: number) => {
    if (score >= 85) return "bg-green-100 dark:bg-green-900/30 border-green-200 dark:border-green-800";
    if (score >= 70) return "bg-amber-100 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800";
    return "bg-orange-100 dark:bg-orange-900/30 border-orange-200 dark:border-orange-800";
  };

  const getSelectedIds = (cluster: ClusterGroup): Set<string> => {
    if (clusterSelections[cluster.id]) return clusterSelections[cluster.id];
    return new Set(cluster.exceptions.map(e => e.id));
  };

  const getSelectedCount = (cluster: ClusterGroup): number => {
    return getSelectedIds(cluster).size;
  };

  const toggleClusterItem = (clusterId: string, excId: string, cluster: ClusterGroup) => {
    setClusterSelections(prev => {
      const current = prev[clusterId] || new Set(cluster.exceptions.map(e => e.id));
      const next = new Set(current);
      if (next.has(excId)) next.delete(excId);
      else next.add(excId);
      return { ...prev, [clusterId]: next };
    });
  };

  const getClusterButtonStyle = (cluster: ClusterGroup) => {
    if (cluster.primaryAction === "block_reject") return { backgroundColor: '#ff0d5e', borderColor: '#d60b4e' };
    if (cluster.primaryAction === "request_credit_notes") return { backgroundColor: '#d97706', borderColor: '#b45309' };
    return { backgroundColor: '#39b54a', borderColor: '#2d9240' };
  };

  const handleClusterResolve = (clusterId: string) => {
    const cluster = enrichedClusters.find(c => c.id === clusterId);
    if (!cluster) return;
    const selected = getSelectedIds(cluster);
    if (selected.size === 0) return;
    setResolvedClusters(prev => { const next = new Set(Array.from(prev)); next.add(clusterId); return next; });
    if (onResolve) {
      cluster.exceptions.forEach(exc => {
        if (selected.has(exc.id)) {
          onResolve(exc.id, cluster.primaryAction, `Cluster resolved: ${cluster.primaryActionLabel}`);
        }
      });
    }
    toast({
      title: `${cluster.primaryActionLabel}`,
      description: `Processed ${selected.size} of ${cluster.exceptions.length} documents. ${cluster.exceptions.length - selected.size > 0 ? `${cluster.exceptions.length - selected.size} item(s) moved to Needs Guidance.` : ""}`,
    });
  };

  const handleOpenReview = (item: typeof focusItems[0]) => {
    setResolutionFocusItem(item);
    setResolutionModalOpen(true);
  };

  const handleAcceptAndTrain = (item: FocusItem) => {
    if (onResolve) onResolve(item.exception.id, item.suggestedResolution, `AI recommendation accepted: ${item.aiSuggestion}`);
    setResolvedFocus(prev => { const next = new Set(Array.from(prev)); next.add(item.exception.id); return next; });
    const exc = exceptions.find(e => e.id === item.exception.id);
    if (exc) {
      setTeacherModal({ vendor: exc.vendor, rule: item.aiSuggestion || "AI recommendation accepted" });
    }
    toast({ title: "Exception Resolved", description: `${item.exception.id} has been resolved with action: ${item.suggestedResolution}` });
  };

  const handleResolutionAccept = (id: string, resolution: string, notes: string) => {
    if (onResolve) onResolve(id, resolution, notes);
    setResolvedFocus(prev => { const next = new Set(Array.from(prev)); next.add(id); return next; });
    const exc = exceptions.find(e => e.id === id);
    if (exc) {
      setTeacherModal({ vendor: exc.vendor, rule: notes || "AI recommendation accepted" });
    }
  };

  const handleResolutionCorrect = (id: string, correctedValue: string, notes: string) => {
    if (onResolve) onResolve(id, "manual_correction", notes);
    setResolvedFocus(prev => { const next = new Set(Array.from(prev)); next.add(id); return next; });
    const exc = exceptions.find(e => e.id === id);
    if (exc) {
      setTeacherModal({ vendor: exc.vendor, rule: notes || "Manual correction applied" });
    }
  };

  const handleResolutionReject = (id: string, reason: string) => {
    if (onResolve) onResolve(id, "rejected", reason);
    setResolvedFocus(prev => { const next = new Set(Array.from(prev)); next.add(id); return next; });
  };

  const handleDrawerSave = (id: string, resolution: string, notes: string) => {
    if (onResolve) onResolve(id, resolution, notes);
    setResolvedFocus(prev => { const next = new Set(Array.from(prev)); next.add(id); return next; });
    const exc = exceptions.find(e => e.id === id);
    if (exc) {
      setTeacherModal({ vendor: exc.vendor, rule: resolution || "Manual fix applied" });
    }
  };

  const handleSkipFocus = () => {
    if (currentFocusIndex < focusItems.length - 1) {
      setCurrentFocusIndex(prev => prev + 1);
    }
  };

  const handleTeacherYes = () => {
    if (teacherModal) {
      toast({
        title: "Agent Trained",
        description: `This resolution pattern will be applied to future documents from ${teacherModal.vendor}.`,
      });
    }
    setTeacherModal(null);
  };

  const handleTeacherNo = () => {
    toast({
      title: "One-time Fix",
      description: "This resolution will not be applied to future documents.",
    });
    setTeacherModal(null);
  };

  const [tickerIndex, setTickerIndex] = useState(0);
  const tickerMessages = useMemo(() => [
    "Auto-corrected Tax on INV-2922 (2s ago)",
    "GL Account assigned to INV-3841 (8s ago)",
    "Tolerance override applied to INV-1055 (15s ago)",
    "Duplicate blocked: INV-4102 (22s ago)",
    "Cost Center mapped for INV-2710 (31s ago)",
  ], []);

  useEffect(() => {
    const t = setInterval(() => {
      setTickerIndex(prev => (prev + 1) % tickerMessages.length);
    }, 4000);
    return () => clearInterval(t);
  }, [tickerMessages.length]);

  return (
    <div className="space-y-3 bg-[#F9FAFA] dark:bg-background" data-testid="agent-cockpit-view">
      {/* Command Rail */}
      <div
        className="flex items-center justify-between gap-4 px-4 rounded-lg text-xs text-white overflow-hidden flex-wrap bg-gradient-to-r from-[#4a1259] to-[#8c1c58] shadow-md"
        style={{ height: '40px' }}
        data-testid="live-system-rail"
      >
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          <span className="font-semibold whitespace-nowrap" data-testid="rail-agent-status">Agent Status: <span className="text-green-400">Autonomous Active</span></span>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0 text-white/80">
          <span className="flex items-center gap-1" data-testid="rail-velocity">
            <Zap className="h-3 w-3 text-pink-200" />
            <span className="font-semibold text-white">Velocity:</span> {throughputValue} inv/hr
          </span>
          <span className="text-white/30">|</span>
          <span className="flex items-center gap-1" data-testid="rail-time-saved">
            <Clock className="h-3 w-3 text-pink-200" />
            <span className="font-semibold text-white">Time Saved:</span> {timeSavedHours} hrs
          </span>
        </div>
        <div className="flex items-center gap-1.5 min-w-0 flex-1 justify-end" data-testid="rail-live-ticker">
          <span
            className="flex-shrink-0 px-1.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider animate-pulse bg-white text-[#ff0d5e]"
          >
            Live
          </span>
          <span
            className="truncate font-medium text-white transition-opacity duration-700"
            key={tickerIndex}
            style={{ animation: 'fadeInOut 4s ease-in-out' }}
          >
            {tickerMessages[tickerIndex]}
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-3" data-testid="velocity-hud">
        <Card className="px-3 py-2 bg-white dark:bg-card shadow-sm" data-testid="metric-cash-preservation">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-3.5 w-3.5 flex-shrink-0" style={{ color: '#39b54a' }} />
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground leading-tight">Cash Preservation</p>
              <p className="text-xs font-bold leading-tight">$16,400 <span className="font-normal text-muted-foreground">in error prevention (duplicates/overpayment)</span></p>
            </div>
          </div>
        </Card>

        <Card className="px-3 py-2 bg-white dark:bg-card shadow-sm" data-testid="metric-workload-reduction">
          <div className="flex items-center gap-2">
            <Zap className="h-3.5 w-3.5 flex-shrink-0" style={{ color: '#8b5cf6' }} />
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground leading-tight">Workload Reduction</p>
              <p className="text-xs font-bold leading-tight">94% <span className="font-normal text-muted-foreground">documents processed touchlessly</span></p>
            </div>
          </div>
        </Card>

        <Card className={`px-3 py-2 bg-white dark:bg-card shadow-sm ${bottleneck.pct >= 20 ? "border-amber-400 dark:border-amber-700" : ""}`} data-testid="metric-bottleneck-alert">
          <div className="flex items-center gap-2">
            <AlertTriangle className={`h-3.5 w-3.5 flex-shrink-0 ${bottleneck.pct >= 20 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}`} />
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground leading-tight">Bottleneck</p>
              <p className="text-xs font-bold leading-tight">{bottleneck.pct}% <span className="font-normal text-muted-foreground">of volume</span></p>
            </div>
          </div>
        </Card>
      </div>

      {/* Workspace: Focus Stack (60%) + Smart Clusters (40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Focus Stack - Left (3 cols = 60%) */}
        <div className="lg:col-span-3 space-y-3" data-testid="focus-stack">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HandHelping className="h-4 w-4 text-foreground" />
              <h3 className="text-sm font-semibold">Needs Guidance</h3>
              <Badge variant="secondary">{focusItems.length - resolvedFocus.size} items awaiting decision</Badge>
            </div>
          </div>

          <ScrollArea className="h-[calc(100vh-240px)]">
            <div className="space-y-3 pr-3">
              {currentFocus ? (
                <>
                  <Card
                    className="overflow-visible border-border/60 bg-white dark:bg-card"
                    data-testid={`focus-card-${currentFocus.exception.id}`}
                  >
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Badge variant="destructive" className="text-xs">Priority Item</Badge>
                            {currentFocus.exception.daysOpen > 3 && (
                              <Badge variant="outline" className="text-xs border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400">
                                {currentFocus.exception.daysOpen}d open
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm font-semibold mt-1">{currentFocus.exception.invoice}</p>
                          <p className="text-xs text-muted-foreground">{currentFocus.exception.vendor} &middot; ${currentFocus.exception.amount.toLocaleString()}</p>
                        </div>
                        <div className={`flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-medium ${getConfidenceBg(currentFocus.confidenceScore)}`}>
                          <Brain className={`h-3 w-3 ${getConfidenceColor(currentFocus.confidenceScore)}`} />
                          <span className={getConfidenceColor(currentFocus.confidenceScore)}>{currentFocus.confidenceScore}%</span>
                        </div>
                      </div>

                      <div className="space-y-1.5" data-testid="focus-errors-list">
                        {currentFocus.errors.map((err, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-2 text-xs px-2.5 py-1.5 rounded-md bg-destructive/5 border border-destructive/20"
                            data-testid={`focus-error-${i}`}
                          >
                            <X className="h-3 w-3 text-destructive flex-shrink-0" />
                            <span className="font-medium">{err.type}</span>
                            {err.detail && <span className="text-muted-foreground">({err.detail})</span>}
                          </div>
                        ))}
                      </div>

                      <div className="p-2.5 rounded-lg bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-800/40">
                        <div className="flex items-start gap-2">
                          <Bot className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-blue-900 dark:text-blue-200 leading-relaxed">{currentFocus.aiReasoning}</p>
                        </div>
                      </div>

                      {currentFocus.errors.length === 1 ? (
                        <>
                          <div className="p-2.5 rounded-lg bg-green-50/70 dark:bg-green-950/20 border border-green-200/60 dark:border-green-800/40">
                            <div className="flex items-start gap-2">
                              <Sparkles className="h-3.5 w-3.5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                              <p className="text-xs text-green-900 dark:text-green-200 leading-relaxed">{currentFocus.aiSuggestion}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              onClick={() => handleAcceptAndTrain(currentFocus)}
                              className="text-white flex-1"
                              style={{ backgroundColor: '#39b54a', borderColor: '#2d9240' }}
                              data-testid={`button-accept-train-${currentFocus.exception.id}`}
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Accept & Train
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleOpenReview(currentFocus)}
                              data-testid={`button-review-${currentFocus.exception.id}`}
                            >
                              Review Details
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={handleSkipFocus}
                              data-testid={`button-skip-${currentFocus.exception.id}`}
                            >
                              <SkipForward className="h-3.5 w-3.5 mr-1.5" />
                              Skip
                            </Button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="p-2 rounded-md bg-muted/50 border border-border">
                            <p className="text-xs font-medium text-muted-foreground">
                              Proposed Action: {currentFocus.errors.map(e => {
                                if (e.type === "Price Variance") return `Short Pay Document ($${currentFocus.exception.amount.toLocaleString()})`;
                                if (e.type === "Missing PO" || e.type === "Missing Header PO Reference") return "Link to PO-7477";
                                if (e.type === "Tax Variance") return "Update Tax Code";
                                if (e.type === "Missing GL Account") return "Apply GL Code";
                                if (e.type === "Missing Cost Center") return "Assign Cost Center";
                                if (e.type === "Quantity Variance") return "Adjust Quantity";
                                if (e.type === "Date Logic Error" || e.type === "Date Out of Range") return "Correct Posting Date";
                                if (e.type === "Duplicate Detected") return "Block Duplicate";
                                if (e.type === "Supplier Blocked") return "Escalate to Supplier Mgmt";
                                if (e.type === "Period Closed") return "Repost to Open Period";
                                if (e.type === "Awaiting GR") return "Send GR Reminder";
                                return `Resolve ${e.type}`;
                              }).join(" & ")}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              onClick={() => handleOpenReview(currentFocus)}
                              variant="outline"
                              className="flex-1 font-semibold"
                              style={{ borderColor: '#ff0d5e', color: '#ff0d5e' }}
                              data-testid={`button-review-${currentFocus.exception.id}`}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              Verify Fix
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => { setDrawerException(currentFocus.exception); setDrawerErrors(currentFocus.errors); setDrawerOpen(true); }}
                              data-testid={`button-open-editor-${currentFocus.exception.id}`}
                            >
                              <Pencil className="h-3.5 w-3.5 mr-1.5" />
                              Open Full Editor
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={handleSkipFocus}
                              data-testid={`button-skip-${currentFocus.exception.id}`}
                            >
                              <SkipForward className="h-3.5 w-3.5 mr-1.5" />
                              Skip
                            </Button>
                          </div>
                        </>
                      )}
                    </CardContent>
                  </Card>

                  {focusItems.length > currentFocusIndex + 1 && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">Next Up</p>
                      <div className="space-y-2">
                        {focusItems.slice(currentFocusIndex + 1, currentFocusIndex + 4).map((item, idx) => (
                          <Card
                            key={item.exception.id}
                            className="cursor-pointer hover-elevate overflow-visible"
                            onClick={() => setCurrentFocusIndex(currentFocusIndex + 1 + idx)}
                            data-testid={`next-up-card-${item.exception.id}`}
                          >
                            <CardContent className="p-3">
                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <p className="text-xs font-medium truncate">{item.exception.invoice}</p>
                                    {item.errors.length > 1 && (
                                      <Badge variant="outline" className="text-[10px]">{item.errors.length} errors</Badge>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-muted-foreground truncate mt-0.5">{item.exception.vendor}</p>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <span className="text-xs font-semibold">${item.exception.amount.toLocaleString()}</span>
                                  <span className={`text-[10px] font-medium ${getConfidenceColor(item.confidenceScore)}`}>{item.confidenceScore}%</span>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                </>
              ) : (
                <Card className="p-8 text-center">
                  <CheckCircle className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
                  <p className="font-semibold">Agent Unblocked</p>
                  <p className="text-xs text-muted-foreground mt-1">No items need guidance.</p>
                </Card>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Smart Clusters - Right (2 cols = 40%) */}
        <div className="lg:col-span-2 space-y-3" data-testid="smart-clusters">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-foreground" />
              <h3 className="text-sm font-semibold">Pattern Resolutions</h3>
              <Badge variant="secondary">{activeClusters.length} active</Badge>
            </div>
            <p className="text-xs text-muted-foreground">Grouped by root cause</p>
          </div>

          <ScrollArea className="h-[calc(100vh-240px)]">
            <div className="space-y-3 pr-3">
              {activeClusters.length === 0 ? (
                <Card className="p-10 text-center">
                  <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto mb-3" />
                  <p className="font-semibold text-lg">All Patterns Cleared</p>
                  <p className="text-sm text-muted-foreground mt-1">Great job! Batch work is complete. Check Needs Guidance for individual items.</p>
                </Card>
              ) : (
                activeClusters.map(cluster => (
                  <Card
                    key={cluster.id}
                    className="overflow-visible border-border/60 bg-white dark:bg-card"
                    data-testid={`cluster-card-${cluster.id}`}
                  >
                    <CardContent className="p-5 space-y-3.5">
                      {/* Cluster Header */}
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="space-y-1 min-w-0">
                          <p className="text-sm font-semibold" data-testid={`cluster-title-${cluster.id}`}>
                            {cluster.type} — {cluster.vendor}
                          </p>
                          <p className="text-xs text-muted-foreground" data-testid={`cluster-stats-${cluster.id}`}>
                            Affects <span className="font-medium text-foreground">{cluster.count}</span> Documents
                            {" | "}Total Value: <span className="font-medium text-foreground">${cluster.totalAmount.toLocaleString()}</span>
                          </p>
                        </div>
                        <div className={`flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-medium ${getConfidenceBg(cluster.confidence)}`}>
                          <span className={getConfidenceColor(cluster.confidence)}>{cluster.confidence}%</span>
                        </div>
                      </div>

                      {/* Agent Reasoning */}
                      <div className="p-3 rounded-lg bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-800/40">
                        <div className="flex items-start gap-2.5">
                          <Bot className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                          <div className="space-y-1 min-w-0">
                            <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">Agent Reasoning</p>
                            <p className="text-xs text-blue-900 dark:text-blue-200 leading-relaxed" data-testid={`cluster-reasoning-${cluster.id}`}>
                              {cluster.reasoning} Confidence: {cluster.confidence}%.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Expanded Individual Items with Checkboxes */}
                      {expandedCluster === cluster.id && cluster.exceptions.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-medium text-muted-foreground">Individual Items</p>
                            <p className="text-[10px] text-muted-foreground">{getSelectedCount(cluster)} of {cluster.exceptions.length} selected</p>
                          </div>
                          {cluster.exceptions.map(exc => {
                            const selected = getSelectedIds(cluster);
                            const isChecked = selected.has(exc.id);
                            return (
                              <div key={exc.id} className={`flex items-center gap-3 text-xs px-3 py-2 rounded-md ${isChecked ? "bg-muted/50" : "bg-muted/20 opacity-60"}`} data-testid={`cluster-item-${exc.id}`}>
                                <Checkbox
                                  checked={isChecked}
                                  onCheckedChange={() => toggleClusterItem(cluster.id, exc.id, cluster)}
                                  data-testid={`checkbox-cluster-item-${exc.id}`}
                                />
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button className="font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer" data-testid={`link-invoice-${exc.id}`}>
                                      {exc.invoice}
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent>View Document Details</TooltipContent>
                                </Tooltip>
                                <span className="text-muted-foreground truncate flex-1">{exc.vendor}</span>
                                <span className="font-medium flex-shrink-0" data-testid={`text-amount-${exc.id}`}>${exc.amount.toLocaleString()}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <Button
                          className="text-white flex-1"
                          style={getClusterButtonStyle(cluster)}
                          onClick={() => handleClusterResolve(cluster.id)}
                          disabled={cluster.exceptions.length > 0 && getSelectedCount(cluster) === 0}
                          data-testid={`button-resolve-cluster-${cluster.id}`}
                        >
                          <Zap className="h-4 w-4 mr-2" />
                          {cluster.primaryActionLabel} ({cluster.exceptions.length > 0 ? getSelectedCount(cluster) : cluster.count})
                        </Button>
                        {cluster.exceptions.length > 0 && (
                          <Button
                            variant="outline"
                            onClick={() => setExpandedCluster(expandedCluster === cluster.id ? null : cluster.id)}
                            data-testid={`button-view-items-${cluster.id}`}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            {expandedCluster === cluster.id ? "Hide Items" : "View Items"}
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}

              {/* Resolved Clusters Summary */}
              {resolvedClusters.size > 0 && (
                <div className="p-3 rounded-lg border border-dashed border-emerald-300 dark:border-emerald-700 bg-emerald-50/30 dark:bg-emerald-950/10">
                  <div className="flex items-center gap-2 text-xs">
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-300 font-medium">
                      {resolvedClusters.size} pattern(s) resolved this session ({resolvedCount} documents)
                    </span>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

      </div>

      {/* Invoice Detail Drawer */}
      <InvoiceDetailDrawer
        exception={drawerException}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onSave={handleDrawerSave}
        errors={drawerErrors}
      />

      {/* HITL Split-View Resolution Modal */}
      <AgentResolutionModal
        open={resolutionModalOpen}
        onOpenChange={setResolutionModalOpen}
        focusItem={resolutionFocusItem}
        onAccept={handleResolutionAccept}
        onCorrect={handleResolutionCorrect}
        onReject={handleResolutionReject}
      />

      {/* Update Agent Memory Dialog */}
      <Dialog open={!!teacherModal} onOpenChange={(open) => { if (!open) setTeacherModal(null); }}>
        <DialogContent className="max-w-sm" data-testid="teacher-mode-modal">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Brain className="h-5 w-5 text-violet-600 dark:text-violet-400" />
              Update Agent Memory
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 pt-1">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Should the Agent learn this resolution pattern for <span className="font-medium text-foreground">{teacherModal?.vendor}</span>?
            </p>
            <p className="text-xs text-muted-foreground italic">
              Pattern: {teacherModal?.rule}
            </p>
            <div className="flex items-center gap-2 pt-1">
              <Button onClick={handleTeacherYes} className="flex-1" data-testid="button-teacher-yes">
                <Brain className="h-4 w-4 mr-2" />
                Train Agent
              </Button>
              <Button variant="outline" onClick={handleTeacherNo} className="flex-1" data-testid="button-teacher-no">
                One-time Resolution
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
