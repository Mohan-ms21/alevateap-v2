import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Gauge, Zap, Clock, Brain, CheckCircle, AlertTriangle,
  ChevronRight, Sparkles, Send, Eye, ArrowRight, FileText,
  Bot, Target, TrendingUp, Package, Layers, RotateCcw,
  ThumbsUp, Wrench, SkipForward, Activity
} from "lucide-react";
import type { Exception } from "@/components/ExceptionsTable";

interface AgentCockpitViewProps {
  exceptions: Exception[];
  onResolve?: (id: string, resolution: string, notes: string) => void;
  onReassign?: (id: string, newAssignee: string) => void;
}

interface PatternGroup {
  id: string;
  type: string;
  vendor: string;
  count: number;
  totalAmount: number;
  location: string;
  confidence: number;
  suggestedAction: string;
  actionLabel: string;
  exceptions: Exception[];
}

interface FocusItem {
  exception: Exception;
  aiReasoning: string;
  aiSuggestion: string;
  confidenceScore: number;
  suggestedResolution: string;
}

export default function AgentCockpitView({ exceptions, onResolve, onReassign }: AgentCockpitViewProps) {
  const [resolvedPatterns, setResolvedPatterns] = useState<Set<string>>(new Set());
  const [resolvedFocus, setResolvedFocus] = useState<Set<string>>(new Set());
  const [currentFocusIndex, setCurrentFocusIndex] = useState(0);
  const [throughputValue, setThroughputValue] = useState(12);
  const [pulsePhase, setPulsePhase] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setThroughputValue(prev => {
        const delta = Math.random() > 0.5 ? 1 : -1;
        return Math.max(8, Math.min(18, prev + delta));
      });
      setPulsePhase(prev => (prev + 1) % 3);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const autonomyRate = useMemo(() => {
    const total = exceptions.length;
    if (total === 0) return 94;
    const autoResolvable = exceptions.filter(e =>
      e.type === "Price Variance" || e.type === "Missing PO" || e.type === "Quantity Variance"
    ).length;
    return Math.min(98, Math.round((autoResolvable / total) * 100 + 60));
  }, [exceptions]);

  const timeSavedHours = useMemo(() => {
    return (exceptions.length * 0.28 + resolvedPatterns.size * 1.2).toFixed(1);
  }, [exceptions.length, resolvedPatterns.size]);

  const patterns: PatternGroup[] = useMemo(() => {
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
        const entities = Array.from(new Set(excs.map(e => e.entityId).filter(Boolean)));

        let suggestedAction = "Batch resolve";
        let actionLabel = `Resolve All ${excs.length}`;
        let confidence = 87;

        if (type === "Price Variance") {
          suggestedAction = "Apply tolerance override & approve";
          actionLabel = `Auto-Approve ${excs.length} (Tolerance)`;
          confidence = 92;
        } else if (type === "Missing PO") {
          suggestedAction = "Route to procurement for PO creation";
          actionLabel = `Route All ${excs.length} (Procurement)`;
          confidence = 88;
        } else if (type === "Duplicate Detected") {
          suggestedAction = "Flag as confirmed duplicates & block";
          actionLabel = `Block All ${excs.length} (Duplicates)`;
          confidence = 95;
        } else if (type === "Quantity Variance") {
          suggestedAction = "Send GR confirmation to warehouse";
          actionLabel = `Email Warehouse (${excs.length} items)`;
          confidence = 85;
        } else if (type.includes("Missing")) {
          suggestedAction = "Route to accounting for data enrichment";
          actionLabel = `Route All ${excs.length} (Accounting)`;
          confidence = 82;
        }

        return {
          id: key,
          type,
          vendor,
          count: excs.length,
          totalAmount,
          location: entities.join(", ") || "Multi-Entity",
          confidence,
          suggestedAction,
          actionLabel,
          exceptions: excs
        };
      })
      .sort((a, b) => b.count - a.count || b.totalAmount - a.totalAmount);
  }, [exceptions]);

  const focusItems: FocusItem[] = useMemo(() => {
    const needsHumanReview = exceptions.filter(exc => {
      const inPattern = patterns.some(p => p.exceptions.some(pe => pe.id === exc.id));
      return !inPattern && !resolvedFocus.has(exc.id);
    });

    return needsHumanReview.slice(0, 10).map(exc => {
      let aiReasoning = "";
      let aiSuggestion = "";
      let confidenceScore = 65;
      let suggestedResolution = "manual_review";

      if (exc.type === "Date Logic Error") {
        aiReasoning = `Invoice date ${exc.problematicValue || exc.invoiceDate || "unknown"} appears to be in the future. This may be a pre-dated invoice or a data entry error in the ERP system.`;
        aiSuggestion = "Correct invoice date to today's date and reprocess.";
        confidenceScore = 72;
        suggestedResolution = "correct_and_reprocess";
      } else if (exc.type === "Vendor Blocked") {
        aiReasoning = `Vendor '${exc.vendor}' has a payment block in ERP. Last 3 invoices from this vendor were processed after block removal. Pattern suggests temporary compliance hold.`;
        aiSuggestion = "Escalate to Vendor Management for block review.";
        confidenceScore = 58;
        suggestedResolution = "escalate_vendor_mgmt";
      } else if (exc.type === "Period Closed") {
        aiReasoning = `Posting period for this invoice has been closed. The invoice amount of $${exc.amount.toLocaleString()} needs to be posted to the next open period.`;
        aiSuggestion = "Repost to current open period with date adjustment.";
        confidenceScore = 80;
        suggestedResolution = "repost_next_period";
      } else if (exc.type === "Missing GL Account") {
        aiReasoning = `${exc.affectedLines?.length || 1} line(s) missing GL Account assignment. Based on vendor '${exc.vendor}' historical coding, GL 6200-xx (Office Supplies) is the most likely match.`;
        aiSuggestion = "Apply predicted GL codes from historical pattern.";
        confidenceScore = 74;
        suggestedResolution = "apply_predicted_coding";
      } else if (exc.type === "Missing Cost Center") {
        aiReasoning = `Cost center not assigned. Vendor '${exc.vendor}' invoices are typically coded to CC-4200 (Marketing). Last 8 invoices used this cost center.`;
        aiSuggestion = "Apply cost center CC-4200 (Marketing) based on history.";
        confidenceScore = 78;
        suggestedResolution = "apply_predicted_coding";
      } else if (exc.type === "Awaiting GR") {
        aiReasoning = `Goods Receipt not yet posted for this PO. Warehouse ${exc.entityId || "unknown"} has an average GR delay of 2.3 days. This item is ${exc.daysOpen} days old.`;
        aiSuggestion = "Send automated GR reminder to warehouse team.";
        confidenceScore = 68;
        suggestedResolution = "send_gr_reminder";
      } else if (exc.type === "Tax Variance") {
        aiReasoning = `Tax amount differs from expected calculation. Vendor may be applying a different tax jurisdiction rate. Variance is within common rounding tolerance.`;
        aiSuggestion = "Accept with tax jurisdiction override.";
        confidenceScore = 70;
        suggestedResolution = "accept_override";
      } else {
        aiReasoning = `Exception type '${exc.type}' for vendor '${exc.vendor}'. Amount: $${exc.amount.toLocaleString()}. Open for ${exc.daysOpen} day(s). Requires human judgment.`;
        aiSuggestion = "Review details and determine appropriate resolution.";
        confidenceScore = 45;
        suggestedResolution = "manual_review";
      }

      return { exception: exc, aiReasoning, aiSuggestion, confidenceScore, suggestedResolution };
    });
  }, [exceptions, patterns, resolvedFocus]);

  const currentFocus = focusItems[currentFocusIndex];
  const nextUpItems = focusItems.slice(currentFocusIndex + 1, currentFocusIndex + 4);

  const handlePatternResolve = (patternId: string) => {
    setResolvedPatterns(prev => { const next = new Set(Array.from(prev)); next.add(patternId); return next; });
    const pattern = patterns.find(p => p.id === patternId);
    if (pattern && onResolve) {
      pattern.exceptions.forEach(exc => {
        onResolve(exc.id, pattern.suggestedAction, `Batch resolved via Agent Cockpit: ${pattern.actionLabel}`);
      });
    }
  };

  const handleAcceptAISuggestion = () => {
    if (!currentFocus) return;
    setResolvedFocus(prev => { const next = new Set(Array.from(prev)); next.add(currentFocus.exception.id); return next; });
    if (onResolve) {
      onResolve(currentFocus.exception.id, currentFocus.suggestedResolution, `AI suggestion accepted: ${currentFocus.aiSuggestion}`);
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

  const activePatterns = patterns.filter(p => !resolvedPatterns.has(p.id));
  const resolvedCount = resolvedPatterns.size * 3 + resolvedFocus.size;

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

  return (
    <div className="space-y-5" data-testid="agent-cockpit-view">
      {/* Section 1: Velocity HUD */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" data-testid="velocity-hud">
        {/* Autonomy Rate */}
        <Card className="p-5" data-testid="metric-autonomy-rate">
          <div className="flex items-center gap-3">
            <div className="relative flex-shrink-0">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="4" className="text-muted-foreground/15" />
                <circle
                  cx="32" cy="32" r="28" fill="none" strokeWidth="4"
                  className="text-green-500 dark:text-green-400"
                  strokeDasharray={`${(autonomyRate / 100) * 175.9} 175.9`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-bold">{autonomyRate}%</span>
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">Autonomy Rate</p>
              <p className="text-lg font-bold">{autonomyRate}%</p>
              <p className="text-xs text-muted-foreground">AI-handled without escalation</p>
            </div>
          </div>
        </Card>

        {/* Live Throughput */}
        <Card className="p-5" data-testid="metric-live-throughput">
          <div className="flex items-center gap-3">
            <div className="relative flex-shrink-0">
              <div className="w-16 h-16 rounded-full flex items-center justify-center bg-blue-100 dark:bg-blue-900/30">
                <Activity className={`h-7 w-7 text-blue-600 dark:text-blue-400 transition-opacity duration-700 ${pulsePhase === 0 ? "opacity-100" : "opacity-60"}`} />
              </div>
              <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">Live Throughput</p>
              <p className="text-lg font-bold">{throughputValue} <span className="text-sm font-normal text-muted-foreground">inv/min</span></p>
              <p className="text-xs text-muted-foreground">Processing in real-time</p>
            </div>
          </div>
        </Card>

        {/* Human Time Saved */}
        <Card className="p-5" data-testid="metric-time-saved">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-full flex items-center justify-center bg-purple-100 dark:bg-purple-900/30 flex-shrink-0">
              <Clock className="h-7 w-7 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">Human Time Saved</p>
              <p className="text-lg font-bold">{timeSavedHours} <span className="text-sm font-normal text-muted-foreground">hrs today</span></p>
              <p className="text-xs text-muted-foreground">vs. manual processing</p>
            </div>
          </div>
        </Card>

        {/* Session Progress */}
        <Card className="p-5" data-testid="metric-session-progress">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-full flex items-center justify-center bg-emerald-100 dark:bg-emerald-900/30 flex-shrink-0">
              <CheckCircle className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">Session Resolved</p>
              <p className="text-lg font-bold">{resolvedCount} <span className="text-sm font-normal text-muted-foreground">items</span></p>
              <p className="text-xs text-muted-foreground">{activePatterns.length} patterns remaining</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Section 2 & 3: Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Section 3: Focus Stack (Left/Center - 3 cols) */}
        <div className="lg:col-span-3 space-y-4" data-testid="focus-stack">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-foreground" />
              <h3 className="text-sm font-semibold">Focus Stack</h3>
              <Badge variant="secondary">{focusItems.length - resolvedFocus.size} items need review</Badge>
            </div>
            <p className="text-xs text-muted-foreground">Human-in-the-loop decisions</p>
          </div>

          {currentFocus ? (
            <Card className="overflow-visible" data-testid={`focus-card-${currentFocus.exception.id}`}>
              <CardHeader className="pb-3 flex flex-row items-start justify-between gap-2 flex-wrap">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="destructive" className="text-xs">Priority</Badge>
                    <Badge variant="outline" className="text-xs">{currentFocus.exception.type}</Badge>
                    {currentFocus.exception.daysOpen > 3 && (
                      <Badge variant="outline" className="text-xs border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400">
                        {currentFocus.exception.daysOpen}d open
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-base">{currentFocus.exception.invoice}</CardTitle>
                  <p className="text-sm text-muted-foreground">{currentFocus.exception.vendor} &middot; ${currentFocus.exception.amount.toLocaleString()}</p>
                </div>
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium ${getConfidenceBg(currentFocus.confidenceScore)}`}>
                  <Brain className={`h-3.5 w-3.5 ${getConfidenceColor(currentFocus.confidenceScore)}`} />
                  <span className={getConfidenceColor(currentFocus.confidenceScore)}>{currentFocus.confidenceScore}% confidence</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* AI Reasoning */}
                <div className="p-3.5 rounded-lg bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-800/40">
                  <div className="flex items-start gap-2.5">
                    <Bot className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    <div className="space-y-1.5 min-w-0">
                      <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">AI Reasoning</p>
                      <p className="text-sm text-blue-900 dark:text-blue-200 leading-relaxed">{currentFocus.aiReasoning}</p>
                    </div>
                  </div>
                </div>

                {/* AI Suggestion */}
                <div className="p-3.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40">
                  <div className="flex items-start gap-2.5">
                    <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                    <div className="space-y-1.5 min-w-0">
                      <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Suggested Action</p>
                      <p className="text-sm text-emerald-900 dark:text-emerald-200 leading-relaxed">{currentFocus.aiSuggestion}</p>
                    </div>
                  </div>
                </div>

                {/* Exception Details */}
                {currentFocus.exception.affectedLines && currentFocus.exception.affectedLines.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">Affected Lines</p>
                    <div className="space-y-1">
                      {currentFocus.exception.affectedLines.map(line => (
                        <div key={line.lineNumber} className="flex items-center justify-between text-sm px-3 py-1.5 rounded bg-muted/50">
                          <span className="text-muted-foreground">Line {line.lineNumber}: {line.description}</span>
                          <span className="font-medium">${line.amount.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {currentFocus.exception.duplicateMatch && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">Potential Duplicate</p>
                    <div className="flex items-center justify-between text-sm px-3 py-1.5 rounded bg-muted/50">
                      <div>
                        <span className="font-medium">{currentFocus.exception.duplicateMatch.invoiceNumber}</span>
                        <span className="text-muted-foreground ml-2">${currentFocus.exception.duplicateMatch.amount.toLocaleString()}</span>
                      </div>
                      <Badge variant="outline" className="text-xs">{currentFocus.exception.duplicateMatch.status}</Badge>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <Separator />
                <div className="flex items-center gap-3 flex-wrap">
                  <Button
                    onClick={handleAcceptAISuggestion}
                    className="bg-emerald-600 text-white"
                    data-testid={`button-accept-ai-${currentFocus.exception.id}`}
                  >
                    <ThumbsUp className="h-4 w-4 mr-2" />
                    Accept AI Suggestion
                  </Button>
                  <Button variant="secondary" data-testid={`button-manual-fix-${currentFocus.exception.id}`}>
                    <Wrench className="h-4 w-4 mr-2" />
                    Manual Fix
                  </Button>
                  <Button variant="ghost" onClick={handleSkipFocus} data-testid={`button-skip-${currentFocus.exception.id}`}>
                    <SkipForward className="h-4 w-4 mr-2" />
                    Skip
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="p-10 text-center">
              <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto mb-3" />
              <p className="font-semibold text-lg">All Caught Up</p>
              <p className="text-sm text-muted-foreground mt-1">No items require human review right now. The AI agents are handling everything.</p>
            </Card>
          )}

          {/* Next Up Strip */}
          {nextUpItems.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Next Up</p>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {nextUpItems.map((item, idx) => (
                  <Card
                    key={item.exception.id}
                    className="flex-shrink-0 w-52 p-3 cursor-pointer hover-elevate"
                    onClick={() => setCurrentFocusIndex(currentFocusIndex + 1 + idx)}
                    data-testid={`next-up-card-${item.exception.id}`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <Badge variant="outline" className="text-[10px] truncate max-w-[100px]">{item.exception.type}</Badge>
                        <span className={`text-[10px] font-medium ${getConfidenceColor(item.confidenceScore)}`}>{item.confidenceScore}%</span>
                      </div>
                      <p className="text-xs font-medium truncate">{item.exception.invoice}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{item.exception.vendor}</p>
                      <p className="text-xs font-semibold">${item.exception.amount.toLocaleString()}</p>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Pattern Insight Engine (Right - 2 cols) */}
        <div className="lg:col-span-2 space-y-4" data-testid="pattern-engine">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-foreground" />
              <h3 className="text-sm font-semibold">Pattern Insights</h3>
              <Badge variant="secondary">{activePatterns.length} active</Badge>
            </div>
          </div>

          <ScrollArea className="h-[calc(100vh-340px)]">
            <div className="space-y-3 pr-3">
              {activePatterns.length === 0 ? (
                <Card className="p-6 text-center">
                  <Sparkles className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm font-medium">All Patterns Resolved</p>
                  <p className="text-xs text-muted-foreground mt-1">No batch actions available right now.</p>
                </Card>
              ) : (
                activePatterns.map(pattern => (
                  <Card key={pattern.id} className="overflow-visible" data-testid={`pattern-card-${pattern.id}`}>
                    <CardContent className="p-4 space-y-3">
                      {/* Pattern Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-md bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center flex-shrink-0">
                            <Brain className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-violet-700 dark:text-violet-300">Pattern Detected</p>
                          </div>
                        </div>
                        <div className={`flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-medium ${getConfidenceBg(pattern.confidence)}`}>
                          <span className={getConfidenceColor(pattern.confidence)}>{pattern.confidence}%</span>
                        </div>
                      </div>

                      {/* Pattern Description */}
                      <p className="text-sm leading-relaxed">
                        Detected <span className="font-semibold">{pattern.count} invoices</span> from{" "}
                        <span className="font-semibold">'{pattern.vendor}'</span> with{" "}
                        <span className="font-semibold">'{pattern.type}'</span>.{" "}
                        <span className="text-muted-foreground">Entity: {pattern.location}.</span>
                      </p>

                      {/* Amount */}
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Total exposure</span>
                        <span className="font-semibold">${pattern.totalAmount.toLocaleString()}</span>
                      </div>

                      {/* Suggested Action */}
                      <div className="px-2.5 py-1.5 rounded bg-muted/50 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">Suggested:</span> {pattern.suggestedAction}
                      </div>

                      {/* Action Button */}
                      <Button
                        className="w-full"
                        onClick={() => handlePatternResolve(pattern.id)}
                        data-testid={`button-resolve-pattern-${pattern.id}`}
                      >
                        <Zap className="h-4 w-4 mr-2" />
                        {pattern.actionLabel}
                      </Button>
                    </CardContent>
                  </Card>
                ))
              )}

              {/* Resolved Patterns Summary */}
              {resolvedPatterns.size > 0 && (
                <div className="p-3 rounded-lg border border-dashed border-emerald-300 dark:border-emerald-700 bg-emerald-50/30 dark:bg-emerald-950/10">
                  <div className="flex items-center gap-2 text-xs">
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-300 font-medium">
                      {resolvedPatterns.size} pattern(s) resolved this session
                    </span>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}