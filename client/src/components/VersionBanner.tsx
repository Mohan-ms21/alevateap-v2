import { useVersion, STATUS_CONFIG } from "@/context/VersionContext";
import { AlertTriangle, CheckCircle2, FlaskConical, GitBranch, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function VersionBanner() {
  const { selectedVersion, developerMode, isLoading } = useVersion();

  if (isLoading) {
    return (
      <div className="border-b px-4 py-2 flex flex-wrap items-center gap-x-4 gap-y-1" data-testid="version-banner">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-3 w-64" />
      </div>
    );
  }

  const config = STATUS_CONFIG[selectedVersion.status];
  const isApproved = selectedVersion.status === "Approved for development";
  const isNotApproved = !isApproved;

  return (
    <div
      className={`border-b px-4 py-2 flex flex-wrap items-start gap-x-4 gap-y-1 text-xs ${config.bg} ${config.darkBg}`}
      data-testid="version-banner"
    >
      {/* Left cluster: version meta */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <GitBranch className={`h-3.5 w-3.5 ${config.color} ${config.darkColor} flex-shrink-0`} />
          <span className="font-semibold text-foreground" data-testid="banner-version-number">
            v{selectedVersion.number}
          </span>
        </div>

        <Badge
          variant="outline"
          className={`text-[10px] h-5 px-1.5 font-medium no-default-hover-elevate no-default-active-elevate border ${config.color} ${config.darkColor} ${config.bg} ${config.darkBg}`}
          data-testid="banner-version-status"
        >
          {selectedVersion.status === "Approved for development" ? (
            <CheckCircle2 className="h-2.5 w-2.5 mr-1" />
          ) : selectedVersion.status === "Experimental" ? (
            <FlaskConical className="h-2.5 w-2.5 mr-1" />
          ) : null}
          {selectedVersion.status}
        </Badge>

        {selectedVersion.isCurrentBaseline && (
          <Badge
            variant="outline"
            className="text-[10px] h-5 px-1.5 font-medium no-default-hover-elevate no-default-active-elevate border-emerald-400 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
            data-testid="banner-baseline-indicator"
          >
            Current baseline
          </Badge>
        )}
      </div>

      {/* Middle: note */}
      <div className="flex items-center gap-1.5 flex-1 min-w-0">
        <Info className="h-3 w-3 text-muted-foreground flex-shrink-0" />
        <span className="text-muted-foreground truncate" data-testid="banner-description">
          {developerMode && selectedVersion.implementationNote
            ? selectedVersion.implementationNote
            : selectedVersion.description}
        </span>
      </div>

      {/* Right: warning if not approved */}
      {isNotApproved && (
        <div className="flex items-center gap-1 text-amber-700 dark:text-amber-400 flex-shrink-0" data-testid="banner-warning">
          <AlertTriangle className="h-3 w-3 flex-shrink-0" />
          <span className="font-medium">
            This version is not approved for development. Use for reference only.
          </span>
        </div>
      )}
    </div>
  );
}
