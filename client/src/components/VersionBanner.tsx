import { useQuery } from "@tanstack/react-query";
import { GitBranch, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ProtoRegistry {
  currentDevReference: string | null;
  versions: Array<{ versionId: string; versionName: string; status: string }>;
}

export default function VersionBanner() {
  const { data: registry } = useQuery<ProtoRegistry>({
    queryKey: ["/api/prototype-versions"],
    staleTime: 60_000,
  });

  const currentRef = registry?.currentDevReference ?? null;
  const refVersion = currentRef
    ? registry?.versions.find((v) => v.versionId === currentRef)
    : null;

  return (
    <div
      className="border-b px-4 py-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs bg-violet-50/60 dark:bg-violet-950/20 border-violet-200/60 dark:border-violet-800/40"
      data-testid="version-banner"
    >
      <div className="flex items-center gap-1.5">
        <GitBranch className="h-3.5 w-3.5 text-violet-500 dark:text-violet-400 flex-shrink-0" />
        <span className="font-semibold text-violet-700 dark:text-violet-300" data-testid="banner-working-label">
          Working prototype
        </span>
        <Badge
          variant="outline"
          className="text-[10px] h-5 px-1.5 font-medium no-default-hover-elevate no-default-active-elevate border-violet-300 text-violet-600 bg-violet-50 dark:border-violet-700 dark:text-violet-400 dark:bg-violet-950/40"
          data-testid="banner-internal-badge"
        >
          Internal
        </Badge>
      </div>

      {refVersion ? (
        <div className="flex items-center gap-1.5 text-muted-foreground" data-testid="banner-dev-ref">
          <Star className="h-3 w-3 text-emerald-500 flex-shrink-0" />
          <span>
            Dev reference:{" "}
            <span className="font-medium text-foreground">{refVersion.versionId}</span>
            {" · "}
            <span>{refVersion.versionName}</span>
          </span>
        </div>
      ) : (
        <span className="text-muted-foreground/70 text-[11px]" data-testid="banner-no-dev-ref">
          No dev reference set
        </span>
      )}
    </div>
  );
}
