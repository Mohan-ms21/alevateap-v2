import { useState, Fragment } from "react";
import { useVersion, STATUS_CONFIG, composeChangeSummary, type AppVersion, type VersionStatus } from "@/context/VersionContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  GitBranch,
  CheckCircle2,
  ChevronsUp,
  Archive,
  Plus,
  Info,
  FlaskConical,
  Code2,
  Trash2,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronRight,
  Map,
  User,
  Settings,
  Zap,
  Activity,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { ChangeEntry, ChangeCategory } from "@/context/VersionContext";

function StatusBadge({ status }: { status: VersionStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <Badge
      variant="outline"
      className={`text-[10px] h-5 px-1.5 font-medium no-default-hover-elevate no-default-active-elevate border whitespace-nowrap ${config.color} ${config.darkColor} ${config.bg} ${config.darkBg}`}
    >
      {status === "Approved for development" && <CheckCircle2 className="h-2.5 w-2.5 mr-1" />}
      {status === "Experimental" && <FlaskConical className="h-2.5 w-2.5 mr-1" />}
      {STATUS_CONFIG[status].label}
    </Badge>
  );
}

function DevelopmentRelevancePill({ version }: { version: AppVersion }) {
  if (version.isCurrentBaseline) {
    return (
      <Badge
        variant="outline"
        className="text-[10px] h-5 px-1.5 font-medium no-default-hover-elevate no-default-active-elevate border-emerald-400 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 whitespace-nowrap"
      >
        Current baseline
      </Badge>
    );
  }
  if (version.status === "Draft") {
    return <span className="text-xs text-blue-600 dark:text-blue-400">Pending approval</span>;
  }
  if (version.status === "Experimental") {
    return <span className="text-xs text-violet-600 dark:text-violet-400">Tech spike only</span>;
  }
  return <span className="text-xs text-muted-foreground">Reference only</span>;
}

const CATEGORY_ICON: Record<ChangeCategory, React.ReactNode> = {
  version: <GitBranch className="h-3 w-3 text-blue-500" />,
  navigation: <Map className="h-3 w-3 text-slate-400" />,
  role: <User className="h-3 w-3 text-violet-500" />,
  settings: <Settings className="h-3 w-3 text-amber-500" />,
  general: <Zap className="h-3 w-3 text-emerald-500" />,
};

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function LiveLogPanel({ entries }: { entries: ChangeEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="flex items-center gap-2 py-2 px-3 text-xs text-muted-foreground">
        <Activity className="h-3.5 w-3.5" />
        No activity recorded yet — navigate the app to start tracking changes.
      </div>
    );
  }

  const grouped: Record<string, ChangeEntry[]> = {};
  [...entries].reverse().forEach((e) => {
    const day = e.timestamp.split("T")[0];
    if (!grouped[day]) grouped[day] = [];
    grouped[day].push(e);
  });

  return (
    <div className="space-y-1 py-1 px-3 max-h-52 overflow-y-auto">
      {Object.entries(grouped).map(([day, dayEntries]) => (
        <div key={day}>
          <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide mt-1 mb-0.5">{day}</p>
          {dayEntries.map((entry) => (
            <div key={entry.id} className="flex items-start gap-2 py-0.5">
              <span className="mt-0.5 flex-shrink-0">{CATEGORY_ICON[entry.category]}</span>
              <span className="text-xs text-foreground flex-1">{entry.description}</span>
              <span className="text-[10px] text-muted-foreground flex-shrink-0">{formatTime(entry.timestamp)}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

type ConfirmAction =
  | { type: "promote"; version: AppVersion }
  | { type: "supersede"; version: AppVersion }
  | { type: "archive"; version: AppVersion };

export default function VersionHistory() {
  const {
    versions,
    selectedVersion,
    developerMode,
    changeLogs,
    setSelectedVersionId,
    createDraftFromCurrent,
    promoteToApproved,
    markSuperseded,
    archiveVersion,
  } = useVersion();
  const { toast } = useToast();
  const [confirmDialog, setConfirmDialog] = useState<ConfirmAction | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [expandedLogs, setExpandedLogs] = useState<Set<string>>(new Set());

  const toggleLog = (id: string) => {
    setExpandedLogs((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleCreateDraft = () => {
    createDraftFromCurrent();
    toast({ title: "Draft created", description: `A new draft has been created from v${selectedVersion.number}.`, duration: 3000 });
  };

  const handleConfirm = () => {
    if (!confirmDialog) return;
    if (confirmDialog.type === "promote") {
      promoteToApproved(confirmDialog.version.id);
      toast({ title: "Version promoted", description: `v${confirmDialog.version.number} is now the approved development baseline.`, duration: 4000 });
    } else if (confirmDialog.type === "supersede") {
      markSuperseded(confirmDialog.version.id);
      toast({ title: "Version superseded", description: `v${confirmDialog.version.number} has been marked as superseded.`, duration: 3000 });
    } else if (confirmDialog.type === "archive") {
      archiveVersion(confirmDialog.version.id);
      toast({ title: "Version archived", description: `v${confirmDialog.version.number} has been archived and hidden from the active list.`, duration: 3000 });
    }
    setConfirmDialog(null);
  };

  const activeVersions = developerMode
    ? versions.filter((v) => v.status !== "Experimental" && !v.archived)
    : versions.filter((v) => !v.archived);

  const archivedVersions = versions.filter((v) => v.archived);
  const displayedVersions = showArchived ? versions : activeVersions;

  const canArchive = (v: AppVersion) =>
    !v.isCurrentBaseline && (v.status === "Superseded" || v.status === "Deprecated" || v.status === "Experimental");

  return (
    <div className="space-y-6" data-testid="page-version-history">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Version History</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track approved scope, drafts, and experimental changes for this prototype.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {archivedVersions.length > 0 && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowArchived((v) => !v)}
              data-testid="button-toggle-archived"
              className="flex items-center gap-1.5 text-muted-foreground"
            >
              {showArchived ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showArchived ? "Hide archived" : `Show archived (${archivedVersions.length})`}
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={handleCreateDraft}
            data-testid="button-create-draft"
            className="flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Create draft from current
          </Button>
        </div>
      </div>

      {developerMode && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 text-xs text-blue-700 dark:text-blue-400">
          <Code2 className="h-3.5 w-3.5 flex-shrink-0" />
          <span>
            <span className="font-semibold">Developer Mode active</span> — defaulted to the current approved baseline. Experimental versions are hidden.
          </span>
        </div>
      )}

      {/* Table */}
      <div className="rounded-md border bg-card">
        <Table data-testid="table-version-history">
          <TableHeader>
            <TableRow>
              <TableHead className="w-28">Version</TableHead>
              <TableHead className="w-44">Status</TableHead>
              <TableHead className="w-32">Date</TableHead>
              <TableHead>Summary of changes</TableHead>
              <TableHead className="w-36">Development relevance</TableHead>
              <TableHead className="w-44 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {displayedVersions.map((version) => {
              const isDraft = version.status === "Draft";
              const log = changeLogs[version.id] ?? [];
              const isLogExpanded = expandedLogs.has(version.id);

              return (
                <Fragment key={version.id}>
                  <TableRow
                    className={[
                      selectedVersion.id === version.id ? "bg-muted/50" : "",
                      version.archived ? "opacity-50" : "",
                    ].join(" ")}
                    data-testid={`row-version-${version.id}`}
                  >
                    <TableCell>
                      <button
                        className="flex items-center gap-1.5 hover-elevate rounded-sm px-1 py-0.5 text-sm font-medium disabled:pointer-events-none"
                        onClick={() => !version.archived && setSelectedVersionId(version.id)}
                        disabled={version.archived}
                        data-testid={`button-select-version-${version.id}`}
                      >
                        <GitBranch className="h-3.5 w-3.5 text-muted-foreground" />
                        v{version.number}
                      </button>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <StatusBadge status={version.status} />
                        {version.isCurrentBaseline && (
                          <Badge
                            variant="outline"
                            className="text-[10px] h-5 px-1.5 w-fit font-medium no-default-hover-elevate no-default-active-elevate border-emerald-400 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
                          >
                            Current baseline
                          </Badge>
                        )}
                        {version.archived && (
                          <Badge
                            variant="outline"
                            className="text-[10px] h-5 px-1.5 w-fit font-medium no-default-hover-elevate no-default-active-elevate border-slate-300 text-slate-500 dark:text-slate-500"
                          >
                            Archived
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-0.5 text-xs">
                        <span className="text-foreground">{version.lastUpdatedDate}</span>
                        <span className="text-muted-foreground">Created {version.createdDate}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="text-xs text-foreground">{version.changes}</p>
                        {developerMode && version.implementationNote && !version.archived && (
                          <div className="flex items-start gap-1 mt-1">
                            <Code2 className="h-3 w-3 text-blue-500 flex-shrink-0 mt-0.5" />
                            <p className="text-[11px] text-blue-600 dark:text-blue-400">
                              {version.implementationNote}
                            </p>
                          </div>
                        )}
                        {isDraft && !version.archived && (
                          <button
                            className="flex items-center gap-1 text-[11px] text-muted-foreground hover-elevate rounded-sm px-0.5 mt-0.5"
                            onClick={() => toggleLog(version.id)}
                            data-testid={`button-toggle-log-${version.id}`}
                          >
                            {isLogExpanded
                              ? <ChevronDown className="h-3 w-3" />
                              : <ChevronRight className="h-3 w-3" />
                            }
                            {log.length > 0 ? `${log.length} activity log entries` : "Activity log"}
                          </button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {version.archived ? (
                        <span className="text-xs text-muted-foreground">Archived</span>
                      ) : (
                        <DevelopmentRelevancePill version={version} />
                      )}
                    </TableCell>
                    <TableCell>
                      {version.archived ? null : (
                        <div className="flex items-center justify-end gap-1">
                          {version.status === "Draft" && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 text-xs px-2 gap-1"
                                  onClick={() => setConfirmDialog({ type: "promote", version })}
                                  data-testid={`button-promote-${version.id}`}
                                >
                                  <ChevronsUp className="h-3 w-3" />
                                  Promote
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="text-xs">Promote this draft to the approved baseline</TooltipContent>
                            </Tooltip>
                          )}

                          {(version.status === "Approved for development" || version.status === "Draft") &&
                            !version.isCurrentBaseline && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 text-xs px-2 gap-1 text-muted-foreground"
                                    onClick={() => setConfirmDialog({ type: "supersede", version })}
                                    data-testid={`button-supersede-${version.id}`}
                                  >
                                    <Archive className="h-3 w-3" />
                                    Supersede
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="text-xs">Mark this version as superseded</TooltipContent>
                              </Tooltip>
                            )}

                          {version.isCurrentBaseline && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 text-xs px-2 gap-1 text-muted-foreground"
                                  onClick={() => setConfirmDialog({ type: "supersede", version })}
                                  data-testid={`button-supersede-baseline-${version.id}`}
                                >
                                  <Archive className="h-3 w-3" />
                                  Supersede
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="text-xs">Mark the current baseline as superseded</TooltipContent>
                            </Tooltip>
                          )}

                          {canArchive(version) && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 text-xs px-2 gap-1 text-muted-foreground"
                                  onClick={() => setConfirmDialog({ type: "archive", version })}
                                  data-testid={`button-archive-${version.id}`}
                                >
                                  <Trash2 className="h-3 w-3" />
                                  Archive
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="text-xs">Archive this version — hides it from the active list</TooltipContent>
                            </Tooltip>
                          )}

                          {!["Draft", "Approved for development"].includes(version.status) && !canArchive(version) && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span><Info className="h-3.5 w-3.5 text-muted-foreground" /></span>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="text-xs">No actions available for this status</TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                      )}
                    </TableCell>
                  </TableRow>

                  {/* Expandable live log for Draft versions */}
                  {isDraft && !version.archived && isLogExpanded && (
                    <TableRow key={`${version.id}-log`} className="bg-muted/20">
                      <TableCell colSpan={6} className="py-0 px-0">
                        <div className="border-t border-dashed">
                          <div className="flex items-center gap-1.5 px-3 pt-2 pb-0.5">
                            <Activity className="h-3 w-3 text-muted-foreground" />
                            <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">
                              Live activity log — auto-updates as you use the app
                            </span>
                          </div>
                          <LiveLogPanel entries={log} />
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Confirm Dialog */}
      <Dialog open={!!confirmDialog} onOpenChange={() => setConfirmDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirmDialog?.type === "promote" && `Promote v${confirmDialog.version.number} to approved baseline?`}
              {confirmDialog?.type === "supersede" && `Mark v${confirmDialog?.version.number} as superseded?`}
              {confirmDialog?.type === "archive" && `Archive v${confirmDialog?.version.number}?`}
            </DialogTitle>
            <DialogDescription className="text-sm">
              {confirmDialog?.type === "promote" && (
                <>This will promote <strong>v{confirmDialog.version.number}</strong> to the current approved development baseline. The existing baseline will be marked as superseded.</>
              )}
              {confirmDialog?.type === "supersede" && (
                <>This will mark <strong>v{confirmDialog?.version.number}</strong> as superseded. It will remain visible in the history for reference.</>
              )}
              {confirmDialog?.type === "archive" && (
                <>This will archive <strong>v{confirmDialog?.version.number}</strong> and hide it from the active version list. Use "Show archived" on this page to reveal it again.</>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setConfirmDialog(null)} data-testid="button-dialog-cancel">
              Cancel
            </Button>
            <Button
              size="sm"
              variant={confirmDialog?.type === "archive" ? "destructive" : "default"}
              onClick={handleConfirm}
              data-testid="button-dialog-confirm"
            >
              {confirmDialog?.type === "promote" && "Promote"}
              {confirmDialog?.type === "supersede" && "Mark as superseded"}
              {confirmDialog?.type === "archive" && "Archive version"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
