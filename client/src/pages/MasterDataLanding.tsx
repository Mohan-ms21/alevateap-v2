import { useState, useMemo } from "react";
import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Database,
  RefreshCw,
  Download,
  Globe,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  XCircle,
  Settings,
  Layers,
  Server,
  Coins,
} from "lucide-react";
import {
  entitySummaries,
  companyCodeScopes,
  formatNumber,
} from "@/data/masterDataMockData";
import type { EntitySummary } from "@/data/masterDataMockData";

const enabledEntities = new Set(["gl-accounts", "cost-centers", "profit-centers", "order-numbers", "wbs-elements", "tax-codes", "currencies", "payment-methods", "payment-terms"]);

const entityCurrencyMap: Record<string, string[]> = {
  "gl-accounts": ["USD", "EUR", "GBP"],
  "cost-centers": ["USD", "EUR"],
  "profit-centers": ["USD", "EUR", "JPY"],
  "order-numbers": ["USD"],
  "wbs-elements": ["USD", "EUR"],
  "tax-codes": ["USD", "EUR", "GBP", "JPY"],
  "currencies": ["USD", "EUR", "GBP", "JPY", "CHF", "CAD", "AUD", "SGD", "HKD", "INR", "BRL", "MXN", "CNY"],
  "payment-methods": ["USD", "EUR"],
  "payment-terms": ["USD", "EUR", "GBP"],
};

const entityAssignmentCounts: Record<string, number> = {
  "gl-accounts": 5,
  "cost-centers": 3,
  "profit-centers": 4,
  "order-numbers": 2,
  "wbs-elements": 3,
  "tax-codes": 5,
  "currencies": 8,
  "payment-methods": 3,
  "payment-terms": 4,
};

function StatusPill({ status }: { status: EntitySummary["status"] }) {
  if (status === "active" || status === "no_data") return null;

  const config: Record<string, { label: string; color: string; icon: typeof AlertTriangle }> = {
    stale: { label: "Stale Data", color: "bg-[#FEF3C7] text-[#F59E0B]", icon: Clock },
    failed: { label: "Sync Failed", color: "bg-[#FEE2E2] text-[#E53935]", icon: XCircle },
  };
  const c = config[status];
  if (!c) return null;

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${c.color}`} data-testid={`status-pill-${status}`}>
      <c.icon className="h-3 w-3" />
      {c.label}
    </span>
  );
}

function EntityCard({ entity }: { entity: EntitySummary }) {
  const isEnabled = enabledEntities.has(entity.slug);
  const currencies = entityCurrencyMap[entity.slug] || ["USD"];
  const entityCount = entityAssignmentCounts[entity.slug] || 1;

  const currencyDisplay = currencies.length <= 3
    ? currencies.join(", ")
    : `${currencies.slice(0, 2).join(", ")} +${currencies.length - 2}`;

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

      <div className="mt-2 text-xs text-muted-foreground" data-testid={`text-footer-${entity.id}`}>
        Entities: {entityCount} | Multi-currency: {currencyDisplay}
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
  const [scope, setScope] = useState("all");

  const scopeLabel = scope === "all" ? "all entities" : scope;

  const totalRecords = useMemo(() => entitySummaries.reduce((s, e) => s + e.recordCount, 0), []);

  const activeEntities = useMemo(() => {
    const active = entitySummaries.filter(e => enabledEntities.has(e.slug)).length;
    const total = entitySummaries.length;
    return { active, total };
  }, []);

  const regionGroups = {
    AMERICAS: companyCodeScopes.filter(c => c.region === "AMERICAS"),
    EMEA: companyCodeScopes.filter(c => c.region === "EMEA"),
    APAC: companyCodeScopes.filter(c => c.region === "APAC"),
  };

  return (
    <div className="space-y-6" data-testid="page-master-data-landing">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-muted">
            <Database className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">Master Data</h1>
            <p className="text-muted-foreground text-sm">Foundation data synced from ERP systems</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" data-testid="button-sync-all">
            <RefreshCw className="h-4 w-4 mr-1.5" />
            Sync All
          </Button>
          <Button variant="outline" data-testid="button-export">
            <Download className="h-4 w-4 mr-1.5" />
            Export
          </Button>
          <Link href="/settings/master-data">
            <Button variant="outline" data-testid="button-settings">
              <Settings className="h-4 w-4 mr-1.5" />
              Settings
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-4 flex-wrap text-sm" data-testid="erp-sync-status">
        <span className="flex items-center gap-1.5" data-testid="sync-status-sap">
          <span className="h-2 w-2 rounded-full bg-[#16A34A] inline-block" />
          Last synced: 2 hours ago (SAP)
        </span>
        <span className="flex items-center gap-1.5" data-testid="sync-status-oracle">
          <span className="h-2 w-2 rounded-full bg-[#16A34A] inline-block" />
          Last synced: 3 hours ago (Oracle)
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Globe className="h-4 w-4 text-muted-foreground" />
        <Select value={scope} onValueChange={setScope}>
          <SelectTrigger className="w-[240px]" data-testid="select-scope">
            <SelectValue placeholder="All Entity Codes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Entity Codes</SelectItem>
            {Object.entries(regionGroups).map(([region, codes]) => (
              codes.map(c => (
                <SelectItem key={c.code} value={c.code} data-testid={`option-scope-${c.code}`}>
                  {c.code} - {c.name}
                </SelectItem>
              ))
            ))}
          </SelectContent>
        </Select>
        {scope !== "all" && (
          <span className="text-xs text-muted-foreground" data-testid="text-scope-label">
            Filtered to {scopeLabel}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" data-testid="quick-stats-strip">
        <Card className="p-4" data-testid="stat-total-records">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-muted">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-stat-total-records">{formatNumber(totalRecords)}</p>
              <p className="text-xs text-muted-foreground">Total Records</p>
              <p className="text-[11px] text-muted-foreground">Across 9 types</p>
            </div>
          </div>
        </Card>
        <Card className="p-4" data-testid="stat-active-entities">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-muted">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-stat-active-entities">{activeEntities.active} of {activeEntities.total}</p>
              <p className="text-xs text-muted-foreground">Active Entities</p>
              <p className="text-[11px] text-muted-foreground">In use</p>
            </div>
          </div>
        </Card>
        <Card className="p-4" data-testid="stat-erp-systems">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-muted">
              <Server className="h-4 w-4" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-stat-erp-systems">SAP + Oracle</p>
              <p className="text-xs text-muted-foreground">ERP Systems</p>
              <p className="text-[11px] text-muted-foreground">2 connected</p>
            </div>
          </div>
        </Card>
        <Card className="p-4" data-testid="stat-multi-currency">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-muted">
              <Coins className="h-4 w-4" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-stat-multi-currency">13 active</p>
              <p className="text-xs text-muted-foreground">Multi-Currency</p>
              <p className="text-[11px] text-muted-foreground">USD, EUR, GBP...</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {entitySummaries.map((entity) => (
          <EntityCard key={entity.id} entity={entity} />
        ))}
      </div>
    </div>
  );
}
