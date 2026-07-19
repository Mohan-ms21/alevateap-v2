import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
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
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  GitBranch,
  CheckCircle2,
  Copy,
  ExternalLink,
  Star,
  Archive,
  Terminal,
  AlertTriangle,
  Package,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// ── Types ─────────────────────────────────────────────────────────────────────
interface ProtoVersion {
  versionId: string;
  versionName: string;
  status: "Draft" | "Ready for dev" | "Archived";
  gitRef: string;
  gitTag: string;
  url: string;
  createdAt: string;
  createdBy: string;
  readyForDev: boolean;
  currentDevReference: boolean;
  description: string;
  changeSummary: string[];
  snapshotBuilt: boolean;
  snapshotBuiltAt?: string;
}

interface ProtoRegistry {
  currentDevReference: string | null;
  versions: ProtoVersion[];
}

// ── Status badge ──────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: ProtoVersion["status"] }) {
  const config: Record<ProtoVersion["status"], { label: string; cls: string }> = {
    "Draft": { label: "Draft", cls: "border-blue-200 text-blue-700 bg-blue-50 dark:border-blue-800 dark:text-blue-400 dark:bg-blue-950/40" },
    "Ready for dev": { label: "Ready for dev", cls: "border-emerald-200 text-emerald-700 bg-emerald-50 dark:border-emerald-800 dark:text-emerald-400 dark:bg-emerald-950/40" },
    "Archived": { label: "Archived", cls: "border-slate-200 text-slate-500 bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:bg-slate-900/40" },
  };
  const { label, cls } = config[status] ?? config["Draft"];
  return (
    <Badge variant="outline" className={`text-[10px] h-5 px-1.5 font-medium no-default-hover-elevate no-default-active-elevate ${cls}`}>
      {status === "Ready for dev" && <CheckCircle2 className="h-2.5 w-2.5 mr-1" />}
      {label}
    </Badge>
  );
}

// ── Confirm dialog types ───────────────────────────────────────────────────────
type ConfirmAction =
  | { type: "mark-dev-reference"; version: ProtoVersion }
  | { type: "archive"; version: ProtoVersion };

// ── Main component ────────────────────────────────────────────────────────────
export default function VersionHistory() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [confirmDialog, setConfirmDialog] = useState<ConfirmAction | null>(null);

  const { data: registry, isLoading } = useQuery<ProtoRegistry>({
    queryKey: ["/api/prototype-versions"],
  });

  const markDevRefMutation = useMutation({
    mutationFn: async (versionId: string) => {
      const res = await apiRequest("PATCH", `/api/prototype-versions/${versionId}/mark-dev-reference`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prototype-versions"] });
    },
  });

  const archiveMutation = useMutation({
    mutationFn: async (versionId: string) => {
      const res = await apiRequest("PATCH", `/api/prototype-versions/${versionId}/archive`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prototype-versions"] });
    },
  });

  const handleConfirm = () => {
    if (!confirmDialog) return;
    if (confirmDialog.type === "mark-dev-reference") {
      markDevRefMutation.mutate(confirmDialog.version.versionId, {
        onSuccess: () => {
          toast({ title: "Dev reference updated", description: `${confirmDialog.version.versionId} is now the current dev reference.`, duration: 3000 });
        },
      });
    } else if (confirmDialog.type === "archive") {
      archiveMutation.mutate(confirmDialog.version.versionId, {
        onSuccess: () => {
          toast({ title: "Version archived", description: `${confirmDialog.version.versionId} has been archived.`, duration: 3000 });
        },
      });
    }
    setConfirmDialog(null);
  };

  const copyUrl = (version: ProtoVersion) => {
    const url = `${window.location.origin}${version.url}`;
    navigator.clipboard.writeText(url).then(() => {
      toast({ title: "URL copied", description: url, duration: 2500 });
    });
  };

  const openVersion = (version: ProtoVersion) => {
    window.open(version.url, "_blank");
  };

  const versions = registry?.versions ?? [];
  const sorted = [...versions].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const active = sorted.filter((v) => v.status !== "Archived");
  const archived = sorted.filter((v) => v.status === "Archived");
  const [showArchived, setShowArchived] = useState(false);
  const displayed = showArchived ? sorted : active;
  const currentRef = registry?.currentDevReference;

  return (
    <div className="space-y-6" data-testid="page-prototype-versions">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold">Prototype Versions</h1>
            <Badge variant="outline" className="text-[10px] h-5 px-1.5 font-medium no-default-hover-elevate no-default-active-elevate border-violet-300 text-violet-700 bg-violet-50 dark:border-violet-700 dark:text-violet-400 dark:bg-violet-950/40">
              Internal tooling
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage frozen AP 2.0 prototype snapshots used by Product and Development.
            The current dev reference is the approved version developers should use.
          </p>
        </div>
        {archived.length > 0 && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowArchived((v) => !v)}
            data-testid="button-toggle-archived"
            className="text-muted-foreground"
          >
            {showArchived ? "Hide archived" : `Show archived (${archived.length})`}
          </Button>
        )}
      </div>

      {/* Current dev reference banner */}
      {!isLoading && (
        <div className={`flex flex-wrap items-center gap-3 px-4 py-3 rounded-md border text-sm ${
          currentRef
            ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800"
            : "bg-muted/40 border-border"
        }`}>
          <Star className={`h-4 w-4 flex-shrink-0 ${currentRef ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}`} />
          {currentRef ? (
            <span className="text-emerald-800 dark:text-emerald-300">
              <span className="font-semibold">Current dev reference:</span>{" "}
              {currentRef} —{" "}
              {versions.find((v) => v.versionId === currentRef)?.versionName ?? ""}
              {" "}
              <button
                className="underline underline-offset-2 hover:opacity-80 ml-1"
                onClick={() => copyUrl(versions.find((v) => v.versionId === currentRef)!)}
              >
                Copy URL
              </button>
            </span>
          ) : (
            <span className="text-muted-foreground">No current dev reference set</span>
          )}
        </div>
      )}

      {/* CLI callout */}
      <div className="flex items-start gap-3 px-4 py-3 rounded-md bg-muted/40 border text-xs text-muted-foreground">
        <Terminal className="h-4 w-4 flex-shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-medium text-foreground">Versions are created via CLI scripts</p>
          <p>
            <code className="bg-muted px-1 py-0.5 rounded text-[11px]">npm run prototype:version:create -- --version v1.2.0 --name "My prototype"</code>
          </p>
          <p>
            See <code className="bg-muted px-1 py-0.5 rounded text-[11px]">PROTOTYPE_VERSIONING.md</code> for the full workflow.
          </p>
        </div>
      </div>

      {/* Table or empty state */}
      {isLoading ? (
        <div className="rounded-md border bg-card p-8 text-center text-sm text-muted-foreground">
          Loading...
        </div>
      ) : displayed.length === 0 ? (
        <div className="rounded-md border bg-card p-12 flex flex-col items-center gap-3 text-center" data-testid="empty-state-versions">
          <Package className="h-8 w-8 text-muted-foreground/50" />
          <div>
            <p className="font-medium text-foreground">No prototype versions created yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Create a prototype version when the current working prototype is ready to be saved as a snapshot.
            </p>
          </div>
          <code className="mt-2 text-xs bg-muted px-3 py-1.5 rounded border">
            npm run prototype:version:create -- --version v1.0.0 --name "Baseline"
          </code>
        </div>
      ) : (
        <div className="rounded-md border bg-card" data-testid="table-prototype-versions">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-28">Version</TableHead>
                <TableHead>Name / Description</TableHead>
                <TableHead className="w-36">Status</TableHead>
                <TableHead className="w-32">Git ref</TableHead>
                <TableHead className="w-28">Created</TableHead>
                <TableHead className="w-48 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayed.map((version) => (
                <TableRow
                  key={version.versionId}
                  className={version.status === "Archived" ? "opacity-50" : ""}
                  data-testid={`row-version-${version.versionId}`}
                >
                  {/* Version ID */}
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5">
                        <GitBranch className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                        <span className="text-sm font-medium">{version.versionId}</span>
                      </div>
                      {version.currentDevReference && (
                        <Badge
                          variant="outline"
                          className="text-[10px] h-5 px-1.5 w-fit font-medium no-default-hover-elevate no-default-active-elevate border-emerald-400 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
                          data-testid={`badge-dev-ref-${version.versionId}`}
                        >
                          <Star className="h-2.5 w-2.5 mr-1" />
                          Dev reference
                        </Badge>
                      )}
                    </div>
                  </TableCell>

                  {/* Name / description / change summary */}
                  <TableCell>
                    <div className="space-y-1 max-w-sm">
                      <p className="text-sm font-medium text-foreground">{version.versionName}</p>
                      {version.description && (
                        <p className="text-xs text-muted-foreground">{version.description}</p>
                      )}
                      {version.changeSummary.length > 0 && (
                        <ul className="text-xs text-muted-foreground list-disc list-inside space-y-0.5 mt-1">
                          {version.changeSummary.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <StatusBadge status={version.status} />
                      {!version.snapshotBuilt && version.status !== "Archived" && (
                        <span className="text-[10px] text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          No snapshot
                        </span>
                      )}
                    </div>
                  </TableCell>

                  {/* Git ref */}
                  <TableCell>
                    <div className="flex flex-col gap-0.5">
                      <code className="text-[11px] font-mono text-muted-foreground">
                        {version.gitRef ? version.gitRef.slice(0, 8) : "—"}
                      </code>
                      {version.gitTag && (
                        <code className="text-[10px] font-mono text-muted-foreground/60">
                          {version.gitTag}
                        </code>
                      )}
                    </div>
                  </TableCell>

                  {/* Created */}
                  <TableCell>
                    <div className="flex flex-col gap-0.5 text-xs text-muted-foreground">
                      <span>{new Date(version.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</span>
                      <span>{version.createdBy}</span>
                    </div>
                  </TableCell>

                  {/* Actions */}
                  <TableCell>
                    <div className="flex items-center justify-end gap-1 flex-wrap">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 w-7 p-0"
                            onClick={() => copyUrl(version)}
                            data-testid={`button-copy-url-${version.versionId}`}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-xs">Copy version URL</TooltipContent>
                      </Tooltip>

                      {version.snapshotBuilt && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 w-7 p-0"
                              onClick={() => openVersion(version)}
                              data-testid={`button-open-${version.versionId}`}
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-xs">Open version</TooltipContent>
                        </Tooltip>
                      )}

                      {!version.currentDevReference && version.status !== "Archived" && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 px-2 text-xs gap-1"
                              onClick={() => setConfirmDialog({ type: "mark-dev-reference", version })}
                              data-testid={`button-mark-dev-ref-${version.versionId}`}
                            >
                              <Star className="h-3 w-3" />
                              Mark as dev ref
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-xs">Mark as current dev reference</TooltipContent>
                        </Tooltip>
                      )}

                      {version.status !== "Archived" && !version.currentDevReference && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 w-7 p-0 text-muted-foreground"
                              onClick={() => setConfirmDialog({ type: "archive", version })}
                              data-testid={`button-archive-${version.versionId}`}
                            >
                              <Archive className="h-3.5 w-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-xs">Archive version</TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Confirm dialog */}
      <Dialog open={!!confirmDialog} onOpenChange={() => setConfirmDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirmDialog?.type === "mark-dev-reference" &&
                `Mark ${confirmDialog.version.versionId} as current dev reference?`}
              {confirmDialog?.type === "archive" &&
                `Archive ${(confirmDialog as any).version?.versionId}?`}
            </DialogTitle>
            <DialogDescription className="text-sm">
              {confirmDialog?.type === "mark-dev-reference" && (
                <>
                  This will set <strong>{confirmDialog.version.versionId}</strong> as the version
                  developers should reference. The previous dev reference will remain{" "}
                  <em>Ready for dev</em> but will no longer be the active reference.
                </>
              )}
              {confirmDialog?.type === "archive" && (
                <span className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                  This will archive <strong>{(confirmDialog as any).version?.versionId}</strong>.
                  It will be hidden from the active list but its frozen snapshot remains on disk.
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
              variant={confirmDialog?.type === "archive" ? "destructive" : "default"}
              onClick={handleConfirm}
              data-testid="button-dialog-confirm"
            >
              {confirmDialog?.type === "mark-dev-reference" && "Mark as dev reference"}
              {confirmDialog?.type === "archive" && "Archive version"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
