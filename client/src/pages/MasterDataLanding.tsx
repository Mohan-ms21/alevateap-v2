import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  RefreshCw,
  Download,
  CheckCircle2,
  AlertTriangle,
  Clock,
  XCircle,
} from "lucide-react";
import {
  entitySummaries,
  formatNumber,
} from "@/data/masterDataMockData";
import type { EntitySummary } from "@/data/masterDataMockData";

const enabledEntities = new Set([
  "gl-accounts",
  "cost-centers",
  "profit-centers",
  "internal-orders",
  "wbs-elements",
  "uom-conversions",
  "tax-codes",
  "currencies",
  "payment-methods",
  "payment-terms",
  "entities",
]);

const tabs = [
  {
    id: "organisation",
    label: "Organisation",
    subtitle: "Legal entities and company codes that define your AP processing scope",
    slugs: ["entities"],
  },
  {
    id: "code-dimensions",
    label: "Code Dimensions",
    subtitle: "Account assignment objects used when coding invoice lines",
    slugs: ["gl-accounts", "cost-centers", "profit-centers", "internal-orders", "wbs-elements", "uom-conversions"],
  },
  {
    id: "tax-compliance",
    label: "Tax & Compliance",
    subtitle: "Tax codes and withholding rules applied during invoice validation",
    slugs: ["tax-codes"],
  },
  {
    id: "payment-reference",
    label: "Payment Reference",
    subtitle: "Payment terms, methods, and currencies used for invoice validation and supplier setup",
    slugs: ["currencies", "payment-methods", "payment-terms"],
  },
];

function StatusBadge({ status }: { status: EntitySummary["status"] }) {
  const config: Record<EntitySummary["status"], { label: string; className: string }> = {
    active:            { label: "Active",   className: "bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/20" },
    stale:             { label: "Stale",    className: "bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/20" },
    validation_errors: { label: "Errors",   className: "bg-[#E53935]/10 text-[#E53935] border border-[#E53935]/20" },
    no_data:           { label: "No Data",  className: "bg-[#6B7280]/10 text-[#6B7280] border border-[#6B7280]/20" },
  };
  const c = config[status];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium ${c.className}`}
      data-testid={`status-pill-${status}`}
    >
      {c.label}
    </span>
  );
}

function SyncRow({ entity }: { entity: EntitySummary }) {
  const isStale = entity.status === "stale";
  const hasChanges = entity.syncAdded > 0 || entity.syncUpdated > 0 || entity.syncRemoved > 0;

  return (
    <div className="flex items-center justify-between gap-2">
      {/* record count */}
      <span className="text-sm text-foreground" data-testid={`text-count-${entity.id}`}>
        <span className="font-semibold">{formatNumber(entity.recordCount)}</span>
        <span className="text-muted-foreground ml-1">records</span>
      </span>

      {/* sync time */}
      {isStale ? (
        <span
          className="text-xs text-[#F59E0B] flex items-center gap-1"
          data-testid={`text-sync-stale-${entity.id}`}
        >
          <AlertTriangle className="h-3 w-3" />
          Stale · {entity.lastSyncTime}
        </span>
      ) : (
        <span className="text-xs text-muted-foreground" data-testid={`text-sync-${entity.id}`}>
          {entity.lastSyncTime}
        </span>
      )}
    </div>
  );
}

function DeltaRow({ entity }: { entity: EntitySummary }) {
  const hasChanges = entity.syncAdded > 0 || entity.syncUpdated > 0 || entity.syncRemoved > 0;

  if (!hasChanges) {
    return (
      <p className="text-xs text-muted-foreground" data-testid={`text-no-changes-${entity.id}`}>
        No changes in last sync
      </p>
    );
  }

  return (
    <div className="flex items-center gap-3 flex-wrap" data-testid={`text-sync-deltas-${entity.id}`}>
      {entity.syncAdded > 0 && (
        <span className="text-xs text-[#16A34A] font-medium" data-testid={`text-added-${entity.id}`}>
          +{entity.syncAdded} Added
        </span>
      )}
      {entity.syncUpdated > 0 && (
        <span className="text-xs text-[#D97706] font-medium" data-testid={`text-updated-${entity.id}`}>
          {entity.syncUpdated} Updated
        </span>
      )}
      {entity.syncRemoved > 0 && (
        <span className="text-xs text-[#DC2626] font-medium" data-testid={`text-removed-${entity.id}`}>
          &minus;{entity.syncRemoved} Removed
        </span>
      )}
    </div>
  );
}

function EntityCard({ entity }: { entity: EntitySummary }) {
  const isEnabled = enabledEntities.has(entity.slug);

  const cardContent = (
    <Card
      className={`p-5 flex flex-col gap-3 h-full ${isEnabled ? "hover-elevate cursor-pointer" : "opacity-75"}`}
      data-testid={`card-entity-${entity.id}`}
    >
      {/* Title row */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-[15px] leading-snug" data-testid={`text-title-${entity.id}`}>
          {entity.title}
        </h3>
        <div className="flex items-center gap-2 shrink-0">
          {!isEnabled && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-muted text-muted-foreground border">
              Coming Soon
            </span>
          )}
          <StatusBadge status={entity.status} />
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-muted-foreground leading-relaxed">{entity.description}</p>

      {/* Divider + bottom stats */}
      <div className="mt-auto pt-3 border-t space-y-1.5">
        <SyncRow entity={entity} />
        <DeltaRow entity={entity} />
      </div>
    </Card>
  );

  if (isEnabled) {
    return (
      <Link href={`/master-data/${entity.slug}`} data-testid={`link-entity-${entity.id}`}>
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}

export default function MasterDataLanding() {
  const [activeTab, setActiveTab] = useState("code-dimensions");

  const entityMap = useMemo(() => {
    const map = new Map<string, EntitySummary>();
    entitySummaries.forEach(e => map.set(e.slug, e));
    return map;
  }, []);

  const currentTab = tabs.find(t => t.id === activeTab)!;
  const currentEntities = currentTab.slugs
    .map(slug => entityMap.get(slug))
    .filter((e): e is EntitySummary => e != null);

  return (
    <div className="space-y-0" data-testid="page-master-data-landing">

      {/* Page header */}
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">Master Data</h1>
          <p className="text-muted-foreground text-sm mt-0.5" data-testid="text-page-subtitle">
            Reference data synced from your ERP systems
          </p>
        </div>

        <div className="flex items-center gap-3 mt-1 shrink-0">
          <span className="text-xs text-muted-foreground flex items-center gap-1" data-testid="text-last-synced">
            Last synced: Today, 09:12 AM
          </span>
          <button
            className="text-sm font-medium text-[hsl(var(--sidebar-primary))] hover:underline"
            data-testid="button-sync-all"
          >
            Sync All
          </button>
          <Button
            className="bg-[hsl(var(--sidebar-primary))] hover:bg-[hsl(var(--sidebar-primary))]/90 text-white"
            data-testid="button-export"
          >
            <Download className="h-4 w-4 mr-1.5" />
            Export
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border">
        <nav className="flex gap-0" role="tablist">
          {tabs.map(tab => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                data-testid={`tab-${tab.id}`}
                className={`
                  relative px-4 py-2.5 text-sm font-medium transition-colors
                  ${isActive
                    ? "text-[hsl(var(--sidebar-primary))] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[hsl(var(--sidebar-primary))]"
                    : "text-muted-foreground hover:text-foreground"
                  }
                `}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab subtitle */}
      <p className="text-sm text-muted-foreground mt-4 mb-5" data-testid="text-tab-subtitle">
        {currentTab.subtitle}
      </p>

      {/* Entity card grid */}
      <div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        data-testid={`section-${currentTab.id}`}
      >
        {currentEntities.map(entity => (
          <EntityCard key={entity.id} entity={entity} />
        ))}
      </div>
    </div>
  );
}
