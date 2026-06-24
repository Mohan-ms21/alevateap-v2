import { useState, Fragment } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useVersion,
  STATUS_CONFIG,
  type AppVersion,
  type VersionStatus,
} from "@/context/VersionContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  Plus,
  FlaskConical,
  Code2,
  Eye,
  EyeOff,
  RotateCcw,
  AlertTriangle,
  ChevronDown,
  Trash2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// ── Status badge ──────────────────────────────────────────────────────────────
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

// ── Types ─────────────────────────────────────────────────────────────────────
type ConfirmAction =
  | { type: "promote"; version: AppVersion }
  | { type: "archive"; version: AppVersion }
  | { type: "reset" };

const EDITABLE_STATUSES: VersionStatus[] = ["Draft", "Experimental", "Deprecated"];

// ── Version number sort ───────────────────────────────────────────────────────
function versionToNum(n: string): number {
  const parts = n.split(".");
  return parseInt(parts[0] || "0") * 10000 + parseInt(parts[1] || "0");
}

// ── Main component ────────────────────────────────────────────────────────────
export default function VersionHistory() {
  const {
    versions,
    selectedVersion,
    developerMode,
    isLoading,
    setSelectedVersionId,
    createDraftFromCurrent,
    promoteToApproved,
    archiveVersion,
    updateVersion,
    resetToDefaults,
  } = useVersion();
  const { toast } = useToast();

  const [confirmDialog, setConfirmDialog] = useState<ConfirmAction | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  const handleStatusChange = (id: string, status: VersionStatus) => {
    const v = versions.find((v) => v.id === id);
    updateVersion(id, { status });
    toast({ title: "Status updated", description: `v${v?.number} is now ${STATUS_CONFIG[status].label}.`, duration: 2000 });
  };

  const handleCreateDraft = () => {
    createDraftFromCurrent();
    toast({ title: "Draft created", description: "A new draft has been created.", duration: 3000 });
  };

  const handleConfirm = () => {
    if (!confirmDialog) return;
    if (confirmDialog.type === "promote") {
      promoteToApproved(confirmDialog.version.id);
      toast({ title: "Version promoted", description: `v${confirmDialog.version.number} is now the approved development baseline.`, duration: 4000 });
    } else if (confirmDialog.type === "archive") {
      archiveVersion(confirmDialog.version.id);
      toast({ title: "Version archived", description: `v${confirmDialog.version.number} has been archived.`, duration: 3000 });
    } else if (confirmDialog.type === "reset") {
      resetToDefaults();
      toast({ title: "Reset complete", description: "Version history has been restored to default state.", duration: 3000 });
    }
    setConfirmDialog(null);
  };

  const activeVersions = developerMode
    ? versions.filter((v) => v.status !== "Experimental" && !v.archived)
    : versions.filter((v) => !v.archived);

  const archivedVersions = versions.filter((v) => v.archived);
  const unsortedDisplay = showArchived ? versions : activeVersions;
  const displayedVersions = [...unsortedDisplay].sort((a, b) => versionToNum(b.number) - versionToNum(a.number));

  return (
    <div className="space-y-6" data-testid="page-version-history">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Version History</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track approved scope, drafts, and experimental changes. Changes persist across sessions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
            variant="ghost"
            onClick={() => setConfirmDialog({ type: "reset" })}
            data-testid="button-reset-defaults"
            className="flex items-center gap-1.5 text-muted-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to defaults
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleCreateDraft}
            data-testid="button-create-draft"
            className="flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Create draft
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
              <TableHead className="w-32">Date</TableHead>
              <TableHead>Change log</TableHead>
              <TableHead className="w-52">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i} data-testid={`row-version-skeleton-${i}`}>
                  <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </TableCell>
                  <TableCell><Skeleton className="h-3 w-full" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                </TableRow>
              ))
            ) : displayedVersions.map((version) => (
              <Fragment key={version.id}>
                <TableRow
                  className={[
                    selectedVersion.id === version.id ? "bg-muted/50" : "",
                    version.archived ? "opacity-50" : "",
                  ].join(" ")}
                  data-testid={`row-version-${version.id}`}
                >
                  {/* Version number */}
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

                  {/* Dates */}
                  <TableCell>
                    <div className="flex flex-col gap-0.5 text-xs">
                      <span className="text-foreground">{version.lastUpdatedDate}</span>
                      <span className="text-muted-foreground">Created {version.createdDate}</span>
                    </div>
                  </TableCell>

                  {/* Change log */}
                  <TableCell>
                    <div className="space-y-1">
                      <p className="text-xs text-foreground whitespace-pre-line leading-relaxed">{version.changes}</p>
                      {developerMode && version.implementationNote && !version.archived && (
                        <div className="flex items-start gap-1 mt-1">
                          <Code2 className="h-3 w-3 text-blue-500 flex-shrink-0 mt-0.5" />
                          <p className="text-[11px] text-blue-600 dark:text-blue-400">
                            {version.implementationNote}
                          </p>
                        </div>
                      )}
                    </div>
                  </TableCell>

                  {/* Status — dropdown + Promote + optional Archive */}
                  <TableCell>
                    <div className="flex flex-col gap-1.5">
                      {version.archived ? (
                        <StatusBadge status={version.status} />
                      ) : (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              className="flex items-center gap-0.5 hover-elevate rounded-sm p-0.5 w-fit"
                              data-testid={`button-status-dropdown-${version.id}`}
                            >
                              <StatusBadge status={version.status} />
                              <ChevronDown className="h-3 w-3 text-muted-foreground" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start" className="w-48">
                            {version.isCurrentBaseline && (
                              <>
                                <div className="px-2 py-1 text-[10px] text-muted-foreground">
                                  Changing status removes baseline designation
                                </div>
                                <DropdownMenuSeparator />
                              </>
                            )}
                            {EDITABLE_STATUSES.map((s) => (
                              <DropdownMenuItem
                                key={s}
                                className={`gap-2 ${version.status === s ? "bg-muted/60" : ""}`}
                                onClick={() => s !== version.status && handleStatusChange(version.id, s)}
                                data-testid={`menuitem-status-${version.id}-${s}`}
                              >
                                <StatusBadge status={s} />
                                {version.status === s && <span className="ml-auto text-[10px] text-muted-foreground">current</span>}
                              </DropdownMenuItem>
                            ))}
                            {!version.isCurrentBaseline && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="gap-2 text-destructive focus:text-destructive"
                                  onClick={() => setConfirmDialog({ type: "archive", version })}
                                  data-testid={`menuitem-archive-${version.id}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Archive version
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}

                      {/* Baseline badge */}
                      {version.isCurrentBaseline && (
                        <Badge
                          variant="outline"
                          className="text-[10px] h-5 px-1.5 w-fit font-medium no-default-hover-elevate no-default-active-elevate border-emerald-400 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
                        >
                          Current baseline
                        </Badge>
                      )}

                      {/* Archived badge */}
                      {version.archived && (
                        <Badge
                          variant="outline"
                          className="text-[10px] h-5 px-1.5 w-fit font-medium no-default-hover-elevate no-default-active-elevate border-slate-300 text-slate-500 dark:text-slate-500"
                        >
                          Archived
                        </Badge>
                      )}

                      {/* Promote — only for Draft */}
                      {version.status === "Draft" && !version.archived && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-6 text-xs px-2 gap-1 w-fit"
                              onClick={() => setConfirmDialog({ type: "promote", version })}
                              data-testid={`button-promote-${version.id}`}
                            >
                              <ChevronsUp className="h-3 w-3" />
                              Promote
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-xs">Promote to approved baseline</TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              </Fragment>
            ))}
          </TableBody>

        </Table>
      </div>

      {/* ── Confirm Dialog ───────────────────────────────────────────────────── */}
      <Dialog open={!!confirmDialog} onOpenChange={() => setConfirmDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirmDialog?.type === "promote" && `Promote v${(confirmDialog as any).version?.number} to approved baseline?`}
              {confirmDialog?.type === "archive" && `Archive v${(confirmDialog as any).version?.number}?`}
              {confirmDialog?.type === "reset" && "Reset version history to defaults?"}
            </DialogTitle>
            <DialogDescription className="text-sm">
              {confirmDialog?.type === "promote" && (
                <>This will promote <strong>v{(confirmDialog as any).version?.number}</strong> to the current approved development baseline. The existing baseline will be marked as deprecated.</>
              )}
              {confirmDialog?.type === "archive" && (
                <span className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                  This will archive <strong>v{(confirmDialog as any).version?.number}</strong> and hide it from the active list. Use "Show archived" to reveal it again.
                </span>
              )}
              {confirmDialog?.type === "reset" && (
                <span className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                  This will permanently discard all changes and restore the original default versions. This cannot be undone.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setConfirmDialog(null)} data-testid="button-dialog-cancel">
              Cancel
            </Button>
            <Button
              size="sm"
              variant={confirmDialog?.type === "archive" || confirmDialog?.type === "reset" ? "destructive" : "default"}
              onClick={handleConfirm}
              data-testid="button-dialog-confirm"
            >
              {confirmDialog?.type === "promote" && "Promote to baseline"}
              {confirmDialog?.type === "archive" && "Archive version"}
              {confirmDialog?.type === "reset" && "Reset to defaults"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
