import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Bot,
  CheckCircle,
  AlertTriangle,
  ArrowRightLeft,
  FileText,
  Search,
  Zap,
  Clock,
  TrendingUp,
} from "lucide-react";

interface AgentLogEntry {
  id: string;
  timestamp: Date;
  action: string;
  invoice: string;
  status: "completed" | "in_progress" | "skipped";
  confidence?: number;
  type: "auto_fix" | "routing" | "validation" | "escalation";
}

const AGENT_LOG_TEMPLATES: Omit<AgentLogEntry, "id" | "timestamp">[] = [
  { action: "Auto-corrected Tax Code on", invoice: "INV-2024-1301", status: "completed", confidence: 97, type: "auto_fix" },
  { action: "Matched GR to PO for", invoice: "INV-2024-1289", status: "completed", confidence: 94, type: "auto_fix" },
  { action: "Routed Price Variance to AP Manager for", invoice: "INV-2024-1315", status: "completed", confidence: 88, type: "routing" },
  { action: "Validated duplicate check on", invoice: "INV-2024-1277", status: "completed", confidence: 99, type: "validation" },
  { action: "Applied GL Code prediction for", invoice: "INV-2024-1308", status: "completed", confidence: 91, type: "auto_fix" },
  { action: "Escalated suspected fraud on", invoice: "INV-2024-1322", status: "completed", confidence: 45, type: "escalation" },
  { action: "Auto-assigned Cost Center for", invoice: "INV-2024-1295", status: "completed", confidence: 96, type: "auto_fix" },
  { action: "Verified 3-way match on", invoice: "INV-2024-1340", status: "completed", confidence: 98, type: "validation" },
  { action: "Flagged quantity discrepancy on", invoice: "INV-2024-1287", status: "in_progress", confidence: 72, type: "escalation" },
  { action: "Auto-resolved currency rounding on", invoice: "INV-2024-1356", status: "completed", confidence: 99, type: "auto_fix" },
  { action: "Routing missing contract to Legal for", invoice: "INV-2024-1312", status: "completed", confidence: 85, type: "routing" },
  { action: "Validated vendor master data for", invoice: "INV-2024-1298", status: "completed", confidence: 93, type: "validation" },
];

const typeIcons: Record<string, typeof Bot> = {
  auto_fix: Zap,
  routing: ArrowRightLeft,
  validation: Search,
  escalation: AlertTriangle,
};

const typeColors: Record<string, string> = {
  auto_fix: "text-green-600 dark:text-green-400",
  routing: "text-blue-600 dark:text-blue-400",
  validation: "text-purple-600 dark:text-purple-400",
  escalation: "text-amber-600 dark:text-amber-400",
};

interface LiveAgentFeedProps {
  isActive: boolean;
}

export default function LiveAgentFeed({ isActive }: LiveAgentFeedProps) {
  const [logs, setLogs] = useState<AgentLogEntry[]>([]);
  const [stats, setStats] = useState({ resolved: 0, routed: 0, escalated: 0 });
  const scrollRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!isActive) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    const initialLogs = AGENT_LOG_TEMPLATES.slice(0, 4).map((t, i) => ({
      ...t,
      id: `log-init-${i}`,
      timestamp: new Date(Date.now() - (4 - i) * 12000),
    }));
    setLogs(initialLogs);
    setStats({ resolved: 3, routed: 1, escalated: 0 });

    let templateIndex = 4;
    intervalRef.current = setInterval(() => {
      const template = AGENT_LOG_TEMPLATES[templateIndex % AGENT_LOG_TEMPLATES.length];
      const newLog: AgentLogEntry = {
        ...template,
        id: `log-${Date.now()}`,
        timestamp: new Date(),
      };
      setLogs(prev => [...prev.slice(-19), newLog]);
      setStats(prev => ({
        resolved: prev.resolved + (template.type === "auto_fix" || template.type === "validation" ? 1 : 0),
        routed: prev.routed + (template.type === "routing" ? 1 : 0),
        escalated: prev.escalated + (template.type === "escalation" ? 1 : 0),
      }));
      templateIndex++;
    }, 4000 + Math.random() * 3000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  if (!isActive) return null;

  return (
    <div className="flex flex-col h-full" data-testid="live-agent-feed">
      <div className="flex items-center gap-2 px-4 py-3 border-b">
        <div className="relative">
          <Bot className="h-5 w-5 text-primary" />
          <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-green-500 border-2 border-background animate-pulse" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold">Live Agent Feed</h3>
          <p className="text-xs text-muted-foreground">AI agents actively processing</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 px-4 py-3 border-b bg-muted/30">
        <div className="text-center">
          <p className="text-lg font-bold text-green-600 dark:text-green-400" data-testid="text-agent-resolved">{stats.resolved}</p>
          <p className="text-[10px] text-muted-foreground">Auto-Fixed</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-blue-600 dark:text-blue-400" data-testid="text-agent-routed">{stats.routed}</p>
          <p className="text-[10px] text-muted-foreground">Routed</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-amber-600 dark:text-amber-400" data-testid="text-agent-escalated">{stats.escalated}</p>
          <p className="text-[10px] text-muted-foreground">Escalated</p>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-2 space-y-1.5">
        {logs.map((log, index) => {
          const Icon = typeIcons[log.type] || Bot;
          const isLatest = index === logs.length - 1;
          return (
            <div
              key={log.id}
              className={`flex items-start gap-2.5 p-2.5 rounded-lg transition-all duration-500 ${
                isLatest ? "bg-primary/5 border border-primary/20 ring-1 ring-primary/10" : "bg-muted/20"
              }`}
              data-testid={`agent-log-entry-${log.id}`}
            >
              <div className={`mt-0.5 ${typeColors[log.type]}`}>
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs leading-relaxed">
                  <span className="text-muted-foreground">{log.action}</span>{" "}
                  <span className="font-semibold">{log.invoice}</span>
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-muted-foreground">
                    {log.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                  </span>
                  {log.confidence && (
                    <span className={`text-[10px] font-medium ${
                      log.confidence >= 90 ? "text-green-600 dark:text-green-400" :
                      log.confidence >= 70 ? "text-amber-600 dark:text-amber-400" :
                      "text-red-600 dark:text-red-400"
                    }`}>
                      {log.confidence}% conf.
                    </span>
                  )}
                  {log.status === "completed" && (
                    <CheckCircle className="h-3 w-3 text-green-600 dark:text-green-400" />
                  )}
                  {log.status === "in_progress" && (
                    <Clock className="h-3 w-3 text-amber-500 animate-pulse" />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="px-4 py-2.5 border-t bg-muted/20">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-3.5 w-3.5 text-green-600" />
          <p className="text-[11px] text-muted-foreground">
            <span className="font-medium text-foreground">{stats.resolved + stats.routed}</span> items processed this session
          </p>
        </div>
      </div>
    </div>
  );
}
