import { useMemo } from "react";
import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Database,
  RefreshCw,
  Download,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  XCircle,
  ShieldAlert,
  Link2Off,
} from "lucide-react";
import {
  entitySummaries,
  formatNumber,
  costCentersData,
} from "@/data/masterDataMockData";
import type { EntitySummary } from "@/data/masterDataMockData";

const enabledEntities = new Set(["gl-accounts", "cost-centers", "profit-centers", "internal-orders", "wbs-elements", "tax-codes", "currencies", "payment-methods", "payment-terms", "entities"]);

const sectionDefinitions = [
  {
    label: "Coding Dimensions",
    subtitle: "Account assignment objects used when coding invoice lines",
    slugs: ["gl-accounts", "cost-centers", "profit-centers", "internal-orders", "wbs-elements"],
  },
  {
    label: "Tax & Compliance",
    subtitle: "Tax codes and withholding rules applied during invoice validation",
    slugs: ["tax-codes"],
  },
  {
    label: "Payment Reference",
    subtitle: "Payment terms, methods, and currencies used for invoice validation and supplier setup",
    slugs: ["currencies", "payment-methods", "payment-terms"],
  },
  {
    label: "Organization",
    subtitle: "Legal entities and company codes that define your AP processing scope",
    slugs: ["entities"],
  },
];

function StatusPill({ status }: { status: EntitySummary["status"] }) {
  const config: Record<EntitySummary["status"], { label: string; color: string; icon: typeof CheckCircle2 }> = {
    active: { label: "Active", color: "bg-[#16A34A]/10 text-[#16A34A]", icon: CheckCircle2 },
    stale: { label: "Stale", color: "bg-[#F59E0B]/10 text-[#F59E0B]", icon: Clock },
    validation_errors: { label: "Errors", color: "bg-[#E53935]/10 text-[#E53935]", icon: XCircle },
    no_data: { label: "No Data", color: "bg-[#6B7280]/10 text-[#6B7280]", icon: AlertTriangle },
  };
  const c = config[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${c.color}`} data-testid={`status-pill-${status}`}>
      <c.icon className="h-3 w-3" />
      {c.label}
    </span>
  );
}

function EntityCard({ entity }: { entity: EntitySummary }) {
  const isEnabled = enabledEntities.has(entity.slug);

  const cardContent = (
    <Card className={`p-5 h-full ${isEnabled ? "hover-elevate cursor-pointer" : "opacity-75"}`} data-testid={`card-entity-${entity.id}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 rounded-md bg-muted">
          <entity.icon className="h-5 w-5" />
        </div>
        <div className="flex items-center gap-2">
          {!isEnabled && (
            <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">Coming Soon</Badge>
          )}
          <StatusPill status={entity.status} />
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold" data-testid={`text-title-${entity.id}`}>{entity.title}</h3>
          {isEnabled && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
        </div>
        <p className="text-sm text-muted-foreground">{entity.description}</p>
      </div>

      <div className="mt-4 pt-3 border-t flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold" data-testid={`text-count-${entity.id}`}>{formatNumber(entity.recordCount)}</span>
          <span className="text-xs text-muted-foreground">records</span>
        </div>
        <span className="text-xs text-muted-foreground" data-testid={`text-sync-${entity.id}`}>{entity.lastSyncTime}</span>
      </div>

      {(entity.validationErrors > 0 || entity.unmappedCodes > 0) && (
        <div className="mt-2 flex items-center gap-3">
          {entity.validationErrors > 0 && (
            <span className="text-xs text-[#E53935] flex items-center gap-1" data-testid={`text-errors-${entity.id}`}>
              <ShieldAlert className="h-3 w-3" />
              {entity.validationErrors} errors
            </span>
          )}
          {entity.unmappedCodes > 0 && (
            <span className="text-xs text-[#F59E0B] flex items-center gap-1" data-testid={`text-unmapped-${entity.id}`}>
              <Link2Off className="h-3 w-3" />
              {entity.unmappedCodes} unmapped
            </span>
          )}
        </div>
      )}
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

function BudgetOverrunBanner({ overrunCount }: { overrunCount: number }) {
  if (overrunCount === 0) return null;

  return (
    <div
      className="flex items-center justify-between gap-3 p-4 rounded-md bg-[#F59E0B]/10 border border-[#F59E0B]/20"
      data-testid="banner-budget-overrun"
    >
      <div className="flex items-center gap-3">
        <AlertTriangle className="h-5 w-5 text-[#F59E0B] shrink-0" />
        <div>
          <p className="text-sm font-medium" data-testid="text-budget-overrun-title">Budget Overruns Detected</p>
          <p className="text-xs text-muted-foreground" data-testid="text-budget-overrun-detail">
            {overrunCount} cost center{overrunCount !== 1 ? "s" : ""} exceeding allocated budget
          </p>
        </div>
      </div>
      <Link href="/master-data/cost-centers">
        <Button variant="outline" size="sm" data-testid="button-review-budget-overruns">
          Review
          <ChevronRight className="h-3.5 w-3.5 ml-1" />
        </Button>
      </Link>
    </div>
  );
}

function SectionHeader({ label, subtitle }: { label: string; subtitle: string }) {
  return (
    <div className="space-y-1" data-testid={`section-header-${label.toLowerCase().replace(/\s+/g, "-")}`}>
      <h2 className="text-lg font-semibold">{label}</h2>
      <hr className="border-border" />
      <p className="text-muted-foreground" style={{ fontSize: "13px" }}>{subtitle}</p>
    </div>
  );
}

export default function MasterDataLanding() {
  const ccOverrunCount = useMemo(() => {
    return costCentersData.filter(c => c.budgetAmount != null && c.budgetConsumed != null && c.budgetConsumed > c.budgetAmount).length;
  }, []);

  const entityMap = useMemo(() => {
    const map = new Map<string, EntitySummary>();
    entitySummaries.forEach(e => map.set(e.slug, e));
    return map;
  }, []);

  return (
    <div className="space-y-6" data-testid="page-master-data-landing">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-muted">
            <Database className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">Master Data</h1>
            <p className="text-muted-foreground text-sm" data-testid="text-page-subtitle">Reference data synced from your ERP systems</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground flex items-center gap-1" data-testid="text-last-synced">
            <CheckCircle2 className="h-3 w-3 text-[#16A34A]" />
            Last synced: Today, 09:12 AM
          </span>
          <Button variant="outline" data-testid="button-sync-all">
            <RefreshCw className="h-4 w-4 mr-1.5" />
            Sync All
          </Button>
          <Button variant="outline" data-testid="button-export">
            <Download className="h-4 w-4 mr-1.5" />
            Export
          </Button>
        </div>
      </div>

      <BudgetOverrunBanner overrunCount={ccOverrunCount} />

      {sectionDefinitions.map((section, sIdx) => {
        const sectionEntities = section.slugs
          .map(slug => entityMap.get(slug))
          .filter((e): e is EntitySummary => e != null);

        if (sectionEntities.length === 0) return null;

        return (
          <div key={section.label} className={sIdx > 0 ? "pt-4" : ""} style={sIdx > 0 ? { marginTop: "40px" } : { marginTop: "16px" }} data-testid={`section-${section.label.toLowerCase().replace(/\s+/g, "-")}`}>
            <SectionHeader label={section.label} subtitle={section.subtitle} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
              {sectionEntities.map((entity) => (
                <EntityCard key={entity.id} entity={entity} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
