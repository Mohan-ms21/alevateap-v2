import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  Zap, Clock, Brain, CheckCircle, AlertTriangle,
  Sparkles, Eye, Bot, Target, TrendingUp, Layers,
  ThumbsUp, Wrench, SkipForward, Activity,
  Gauge, BookOpen, X, ArrowRight,
} from "lucide-react";
import type { Exception } from "@/components/ExceptionsTable";
import InvoiceDetailDrawer from "./InvoiceDetailDrawer";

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
  const [teacherModal, setTeacherModal] = useState<{ vendor: string; rule: string } | null>(null);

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

        if (type === "Price Variance") {
          reasoning = `Vendor is billing amounts outside the tolerance threshold. ${excs.length} invoices show consistent variance pattern. Historical data suggests tolerance override is appropriate.`;
          primaryAction = "apply_tolerance_override";
          primaryActionLabel = `Update Master Data & Approve All ${excs.length}`;
          confidence = 92;
        } else if (type === "Missing PO") {
          reasoning = `${excs.length} invoices from '${vendor}' have no matching Purchase Order. Pattern suggests a blanket PO may be needed or PO creation was delayed.`;
          primaryAction = "route_procurement";
          primaryActionLabel = `Route All ${excs.length} to Procurement`;
          confidence = 88;
        } else if (type === "Duplicate Detected") {
          reasoning = `Matching invoice numbers and amounts detected across ${excs.length} submissions. High probability of duplicate payment if processed.`;
          primaryAction = "block_duplicates";
          primaryActionLabel = `Block All ${excs.length} Duplicates`;
          confidence = 96;
        } else if (type === "Quantity Variance") {
          reasoning = `Quantities invoiced differ from GR quantities across ${excs.length} invoices. Warehouse confirmation needed before approval.`;
          primaryAction = "send_gr_confirmation";
          primaryActionLabel = `Email Warehouse (${excs.length} items)`;
          confidence = 85;
        } else if (type === "Tax Variance") {
          reasoning = `Vendor is billing a different tax rate than Master Data expects. ${excs.length} invoices affected. Confidence: ${confidence}%.`;
          primaryAction = "update_master_data";
          primaryActionLabel = `Update Master Data & Approve All ${excs.length}`;
          confidence = 99;
        } else if (type === "Missing GL Account") {
          reasoning = `${excs.length} invoices missing GL Account assignment. Historical coding patterns suggest predictable account mapping.`;
          primaryAction = "apply_predicted_gl";
          primaryActionLabel = `Apply GL Codes & Approve All ${excs.length}`;
          confidence = 82;
        } else if (type === "Date Logic Error") {
          reasoning = `${excs.length} invoices have date anomalies (future dates or closed periods). Dates need correction before posting.`;
          primaryAction = "correct_dates";
          primaryActionLabel = `Correct Dates & Reprocess All ${excs.length}`;
          confidence = 78;
        } else {
          reasoning = `${excs.length} invoices from '${vendor}' share the same exception type '${type}'. Batch resolution recommended.`;
          primaryAction = "batch_resolve";
          primaryActionLabel = `Resolve All ${excs.length}`;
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

  const focusItems: FocusItem[] = useMemo(() => {
    const clusteredIds = new Set<string>();
    clusters.forEach(c => c.exceptions.forEach(e => clusteredIds.add(e.id)));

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
        else if (e.type === "Missing PO") detail = "No PO reference";
        else if (e.type === "Quantity Variance") detail = "Qty mismatch";
        else if (e.type === "Tax Variance") detail = "Rate difference";
        else if (e.type === "Missing GL Account") detail = `${e.affectedLines?.length || 1} lines`;
        else if (e.type === "Missing Cost Center") detail = "No CC assigned";
        else if (e.type === "Date Logic Error") detail = e.problematicValue || "Invalid date";
        else if (e.type === "Vendor Blocked") detail = "Payment blocked";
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
        aiReasoning = `This invoice has ${excs.length} distinct errors that prevent automated resolution. Each error must be evaluated individually.`;
        aiSuggestion = "Open full editor to address each error separately.";
        confidenceScore = 40;
      } else if (primary.type === "Vendor Blocked") {
        aiReasoning = `Vendor '${primary.vendor}' has a payment block in ERP. Last 3 invoices from this vendor were processed after block removal.`;
        aiSuggestion = "Escalate to Vendor Management for block review.";
        confidenceScore = 58;
        suggestedResolution = "escalate_vendor_mgmt";
      } else if (primary.type === "Period Closed") {
        aiReasoning = `Posting period closed. Amount $${primary.amount.toLocaleString()} needs reposting to the current open period.`;
        aiSuggestion = "Repost to current open period with date adjustment.";
        confidenceScore = 80;
        suggestedResolution = "repost_next_period";
      } else if (primary.type === "Missing Cost Center") {
        aiReasoning = `Cost center not assigned. Vendor '${primary.vendor}' invoices are typically coded to CC-4200 (Marketing). Last 8 invoices used this cost center.`;
        aiSuggestion = "Apply cost center CC-4200 (Marketing) based on history.";
        confidenceScore = 78;
        suggestedResolution = "apply_predicted_coding";
      } else if (primary.type === "Awaiting GR") {
        aiReasoning = `Goods Receipt not posted. Warehouse has an average GR delay of 2.3 days. This item is ${primary.daysOpen} days old.`;
        aiSuggestion = "Send automated GR reminder to warehouse team.";
        confidenceScore = 68;
        suggestedResolution = "send_gr_reminder";
      } else {
        aiReasoning = `Exception '${primary.type}' for vendor '${primary.vendor}'. Amount: $${primary.amount.toLocaleString()}. Open for ${primary.daysOpen} day(s). Requires human judgment.`;
        aiSuggestion = "Review details and determine appropriate resolution.";
        confidenceScore = 45;
      }

      items.push({ exception: primary, errors, aiReasoning, aiSuggestion, confidenceScore, suggestedResolution });
    });

    return items.sort((a, b) => {
      if (a.errors.length !== b.errors.length) return b.errors.length - a.errors.length;
      return b.exception.daysOpen - a.exception.daysOpen;
    });
  }, [exceptions, clusters, resolvedFocus]);

  const currentFocus = focusItems[currentFocusIndex];

  const activeClusters = clusters.filter(c => !resolvedClusters.has(c.id));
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

  const handleClusterResolve = (clusterId: string) => {
    setResolvedClusters(prev => { const next = new Set(Array.from(prev)); next.add(clusterId); return next; });
    const cluster = clusters.find(c => c.id === clusterId);
    if (cluster && onResolve) {
      cluster.exceptions.forEach(exc => {
        onResolve(exc.id, cluster.primaryAction, `Cluster resolved: ${cluster.primaryActionLabel}`);
      });
    }
  };

  const handleAcceptAISuggestion = () => {
    if (!currentFocus) return;
    setResolvedFocus(prev => { const next = new Set(Array.from(prev)); next.add(currentFocus.exception.id); return next; });
    if (onResolve) {
      onResolve(currentFocus.exception.id, currentFocus.suggestedResolution, `AI suggestion accepted: ${currentFocus.aiSuggestion}`);
    }
    setTeacherModal({ vendor: currentFocus.exception.vendor, rule: currentFocus.aiSuggestion });
    if (currentFocusIndex < focusItems.length - 1) {
      setCurrentFocusIndex(prev => prev + 1);
    }
  };

  const handleManualFix = () => {
    if (!currentFocus) return;
    setDrawerException(currentFocus.exception);
    setDrawerErrors(currentFocus.errors);
    setDrawerOpen(true);
  };

  const handleDrawerSave = (id: string, resolution: string, notes: string) => {
    if (onResolve) onResolve(id, resolution, notes);
    setResolvedFocus(prev => { const next = new Set(Array.from(prev)); next.add(id); return next; });
    const exc = exceptions.find(e => e.id === id);
    if (exc) {
      setTeacherModal({ vendor: exc.vendor, rule: resolution || "Manual fix applied" });
    }
    if (currentFocusIndex < focusItems.length - 1) {
      setCurrentFocusIndex(prev => prev + 1);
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
        title: "Rule Memorized",
        description: `This resolution will be automated for future invoices from ${teacherModal.vendor}.`,
      });
    }
    setTeacherModal(null);
  };

  const handleTeacherNo = () => {
    toast({
      title: "One-time Fix",
      description: "This resolution will not be applied to future invoices.",
    });
    setTeacherModal(null);
  };

  return (
    <div className="space-y-4" data-testid="agent-cockpit-view">
      {/* Briefing Header */}
      <div className="flex items-center gap-4 px-1" data-testid="briefing-header">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">System Status:</span>
          <span className="flex items-center gap-1.5 text-xs font-semibold">
            Autonomous
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" data-testid="status-indicator" />
          </span>
        </div>
        <Separator orientation="vertical" className="h-4" />
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Processing Velocity:</span>
          <span className="text-xs font-semibold">High</span>
        </div>
      </div>

      {/* Compact Agent KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3" data-testid="velocity-hud">
        <Card className="p-3" data-testid="metric-queue-velocity">
          <div className="flex items-center gap-2.5">
            <div className="relative flex-shrink-0">
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-100 dark:bg-blue-900/30">
                <Gauge className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">Queue Velocity</p>
              <p className="text-sm font-bold">
                {throughputValue} <span className="text-xs font-normal text-muted-foreground">inv/hr</span>
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-3" data-testid="metric-live-throughput">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-emerald-100 dark:bg-emerald-900/30 flex-shrink-0">
              <Activity className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">Clusters Remaining</p>
              <p className="text-sm font-bold">
                {activeClusters.length} <span className="text-xs font-normal text-muted-foreground">groups</span>
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-3" data-testid="metric-time-saved">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-purple-100 dark:bg-purple-900/30 flex-shrink-0">
              <Clock className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">Human Time Saved</p>
              <p className="text-sm font-bold">{timeSavedHours} <span className="text-xs font-normal text-muted-foreground">hrs today</span></p>
            </div>
          </div>
        </Card>

        <Card className={`p-3 ${bottleneck.pct >= 20 ? "border-amber-400 dark:border-amber-700" : ""}`} data-testid="metric-bottleneck-alert">
          <div className="flex items-center gap-2.5">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${bottleneck.pct >= 20 ? "bg-amber-100 dark:bg-amber-900/30" : "bg-muted"}`}>
              <AlertTriangle className={`h-5 w-5 ${bottleneck.pct >= 20 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}`} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">Bottleneck Alert</p>
              <p className="text-sm font-bold">
                {bottleneck.pct}% <span className="text-xs font-normal text-muted-foreground">of volume</span>
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Section 2: Two-column layout - Clusters center stage + Focus Stack sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Smart Clusters - Center Stage (3 cols) */}
        <div className="lg:col-span-3 space-y-4" data-testid="smart-clusters">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-foreground" />
              <h3 className="text-sm font-semibold">Smart Clusters</h3>
              <Badge variant="secondary">{activeClusters.length} active</Badge>
            </div>
            <p className="text-xs text-muted-foreground">Grouped by root cause</p>
          </div>

          <ScrollArea className="h-[calc(100vh-280px)]">
            <div className="space-y-3 pr-3">
              {activeClusters.length === 0 ? (
                <Card className="p-10 text-center">
                  <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto mb-3" />
                  <p className="font-semibold text-lg">All Clusters Resolved</p>
                  <p className="text-sm text-muted-foreground mt-1">No batch actions remaining. Check the Focus Stack for individual items.</p>
                </Card>
              ) : (
                activeClusters.map(cluster => (
                  <Card
                    key={cluster.id}
                    className="overflow-visible"
                    data-testid={`cluster-card-${cluster.id}`}
                  >
                    <CardContent className="p-5 space-y-3.5">
                      {/* Cluster Header */}
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="space-y-1 min-w-0">
                          <p className="text-sm font-semibold" data-testid={`cluster-title-${cluster.id}`}>
                            Pattern: {cluster.type} - {cluster.vendor}
                          </p>
                          <p className="text-xs text-muted-foreground" data-testid={`cluster-stats-${cluster.id}`}>
                            Affects <span className="font-medium text-foreground">{cluster.count}</span> Invoices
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

                      {/* Expanded Individual Items */}
                      {expandedCluster === cluster.id && (
                        <div className="space-y-1.5">
                          <p className="text-xs font-medium text-muted-foreground">Individual Items</p>
                          {cluster.exceptions.map(exc => (
                            <div key={exc.id} className="flex items-center justify-between text-xs px-3 py-2 rounded-md bg-muted/50" data-testid={`cluster-item-${exc.id}`}>
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-medium" data-testid={`text-invoice-${exc.id}`}>{exc.invoice}</span>
                                <span className="text-muted-foreground truncate">{exc.id}</span>
                              </div>
                              <span className="font-medium flex-shrink-0" data-testid={`text-amount-${exc.id}`}>${exc.amount.toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <Button
                          className="flex-1"
                          onClick={() => handleClusterResolve(cluster.id)}
                          data-testid={`button-resolve-cluster-${cluster.id}`}
                        >
                          <Zap className="h-4 w-4 mr-2" />
                          {cluster.primaryActionLabel}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setExpandedCluster(expandedCluster === cluster.id ? null : cluster.id)}
                          data-testid={`button-view-items-${cluster.id}`}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Individual Items
                        </Button>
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
                      {resolvedClusters.size} cluster(s) resolved this session ({resolvedCount} invoices)
                    </span>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Focus Stack - Right Sidebar (2 cols) */}
        <div className="lg:col-span-2 space-y-4" data-testid="focus-stack">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-foreground" />
              <h3 className="text-sm font-semibold">Focus Stack</h3>
              <Badge variant="secondary">{focusItems.length - resolvedFocus.size} edge cases</Badge>
            </div>
          </div>

          <ScrollArea className="h-[calc(100vh-280px)]">
            <div className="space-y-3 pr-3">
              {currentFocus ? (
                <>
                  <Card className="overflow-visible" data-testid={`focus-card-${currentFocus.exception.id}`}>
                    <CardContent className="p-4 space-y-3">
                      {/* Focus Header */}
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Badge variant="destructive" className="text-xs">Edge Case</Badge>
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

                      {/* Multi-Exception Error List */}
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

                      {/* AI Reasoning (compact) */}
                      <div className="p-2.5 rounded-lg bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-800/40">
                        <div className="flex items-start gap-2">
                          <Bot className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-blue-900 dark:text-blue-200 leading-relaxed">{currentFocus.aiReasoning}</p>
                        </div>
                      </div>

                      {/* Suggested Action */}
                      <div className="p-2.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40">
                        <div className="flex items-start gap-2">
                          <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">{currentFocus.aiSuggestion}</p>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <Separator />
                      <div className="flex flex-col gap-2">
                        <Button
                          size="sm"
                          onClick={handleAcceptAISuggestion}
                          className="bg-emerald-600 text-white"
                          data-testid={`button-accept-ai-${currentFocus.exception.id}`}
                        >
                          <ThumbsUp className="h-3.5 w-3.5 mr-1.5" />
                          Accept AI Suggestion
                        </Button>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            onClick={handleManualFix}
                            data-testid={`button-manual-fix-${currentFocus.exception.id}`}
                          >
                            <Wrench className="h-3.5 w-3.5 mr-1.5" />
                            Manual Fix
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
                      </div>
                    </CardContent>
                  </Card>

                  {/* Next Up Strip */}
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

                  {/* Inline Automate Future Resolutions prompt */}
                  {teacherModal && (
                    <div
                      className="p-3 rounded-lg bg-violet-50/70 dark:bg-violet-950/20 border border-violet-200/60 dark:border-violet-800/40"
                      data-testid="teacher-mode-modal"
                    >
                      <div className="flex items-start gap-2.5">
                        <BookOpen className="h-4 w-4 text-violet-600 dark:text-violet-400 mt-0.5 flex-shrink-0" />
                        <div className="space-y-2 min-w-0 flex-1">
                          <div className="space-y-0.5">
                            <p className="text-xs font-semibold text-violet-800 dark:text-violet-300">Automate Future Resolutions</p>
                            <p className="text-[11px] text-violet-700 dark:text-violet-400 leading-relaxed">
                              Apply this rule to future invoices from <span className="font-medium">{teacherModal.vendor}</span>?
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button size="sm" onClick={handleTeacherYes} data-testid="button-teacher-yes">
                              Memorize Rule
                            </Button>
                            <Button size="sm" variant="outline" onClick={handleTeacherNo} data-testid="button-teacher-no">
                              No, One-time Fix
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <Card className="p-8 text-center">
                  <CheckCircle className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
                  <p className="font-semibold">All Caught Up</p>
                  <p className="text-xs text-muted-foreground mt-1">No edge cases require human review.</p>
                </Card>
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
    </div>
  );
}
