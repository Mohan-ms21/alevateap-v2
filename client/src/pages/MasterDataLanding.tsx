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
  ShieldAlert,
  Link2Off,
  CircleAlert,
  BarChart3,
  Briefcase,
  Activity,
} from "lucide-react";
import {
  entitySummaries,
  companyCodeScopes,
  formatNumber,
  glAccountsData,
  taxCodesData,
  costCentersData,
  profitCentersData,
  paymentTermsData,
  currenciesData,
} from "@/data/masterDataMockData";
import type { EntitySummary } from "@/data/masterDataMockData";

const enabledEntities = new Set(["gl-accounts", "cost-centers", "profit-centers", "order-numbers", "wbs-elements", "tax-codes", "currencies", "payment-methods", "payment-terms"]);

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

export default function MasterDataLanding() {
  const [scope, setScope] = useState("all");

  const scopeLabel = scope === "all" ? "all entities" : scope;

  const actionRequired = useMemo(() => {
    const unmapped = entitySummaries.reduce((s, e) => s + e.unmappedCodes, 0);
    const valErrors = entitySummaries.reduce((s, e) => s + e.validationErrors, 0);
    const expiredTax = taxCodesData.filter(t => t.status === "expired").length;
    const blockedGL = glAccountsData.filter(a => a.status === "blocked").length;
    const inactiveCCs = costCentersData.filter(c => c.status === "inactive").length;
    const inactivePCs = profitCentersData.filter(p => p.status === "inactive").length;
    return unmapped + valErrors + expiredTax + blockedGL + inactiveCCs + inactivePCs;
  }, []);

  const dataCompleteness = useMemo(() => {
    const totalRecords = entitySummaries.reduce((s, e) => s + e.recordCount, 0);
    const issueRecords = entitySummaries.reduce((s, e) => s + e.validationErrors + e.unmappedCodes, 0);
    return Math.round(((totalRecords - issueRecords) / totalRecords) * 100);
  }, []);

  const activeUsage = useMemo(() => {
    const totalEntities = entitySummaries.length;
    const activeEntities = entitySummaries.filter(e => e.recordCount > 0 && e.lastSyncMinutesAgo < 360).length;
    return { active: activeEntities, total: totalEntities, rate: Math.round((activeEntities / totalEntities) * 100) };
  }, []);

  const syncHealth = useMemo(() => {
    const total = entitySummaries.length;
    const fresh = entitySummaries.filter(e => e.lastSyncMinutesAgo < 360).length;
    return { fresh, total };
  }, []);

  const riskIndicators = useMemo(() => {
    const blockedAccounts = glAccountsData.filter(a => a.status === "blocked").length;
    const expiredTax = taxCodesData.filter(t => t.status === "expired").length;
    const volatileCurrencies = currenciesData.filter(c => c.status === "stale").length;
    const inactiveTerms = paymentTermsData.filter(t => t.status === "inactive").length;
    return blockedAccounts + expiredTax + volatileCurrencies + inactiveTerms;
  }, []);

  function actionRequiredColor(val: number) {
    if (val < 10) return "text-[#16A34A]";
    if (val < 50) return "text-[#F59E0B]";
    return "text-[#E53935]";
  }

  function syncHealthColor(fresh: number, total: number) {
    if (fresh === total) return "text-[#16A34A]";
    if (fresh >= total - 2) return "text-[#F59E0B]";
    return "text-[#E53935]";
  }

  function riskColor(val: number) {
    if (val === 0) return "text-[#16A34A]";
    if (val <= 5) return "text-[#F59E0B]";
    return "text-[#E53935]";
  }

  const kpiCards = [
    { label: "Action Required", value: `${actionRequired}`, sublabel: "Require attention", icon: CircleAlert, color: actionRequiredColor(actionRequired) },
    { label: "Data Completeness", value: `${dataCompleteness}%`, sublabel: "Target: 95%", icon: BarChart3, color: dataCompleteness >= 95 ? "text-[#16A34A]" : dataCompleteness >= 85 ? "text-[#F59E0B]" : "text-[#E53935]" },
    { label: "Active Usage", value: `${activeUsage.active} / ${activeUsage.total}`, sublabel: "Used in last 30d", icon: Briefcase, color: "text-foreground" },
    { label: "Sync Health", value: `${syncHealth.fresh} / ${syncHealth.total}`, sublabel: "Entities synced", icon: Activity, color: syncHealthColor(syncHealth.fresh, syncHealth.total) },
    { label: "Risk Indicators", value: riskIndicators === 0 ? "None" : `${riskIndicators} issues`, sublabel: riskIndicators === 0 ? "No risks detected" : "Require review", icon: AlertTriangle, color: riskColor(riskIndicators) },
  ];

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
            <p className="text-muted-foreground text-sm">Centralized ERP master data management across all entities</p>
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

      <div className="flex items-center gap-2">
        <Globe className="h-4 w-4 text-muted-foreground" />
        <Select value={scope} onValueChange={setScope}>
          <SelectTrigger className="w-[240px]" data-testid="select-scope">
            <SelectValue placeholder="All Company Codes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Company Codes</SelectItem>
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

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {kpiCards.map((kpi) => (
          <Card key={kpi.label} className="p-4" data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}>
            <div className="flex items-center gap-2 mb-1">
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
            </div>
            <p className={`text-xl font-bold ${kpi.color}`} data-testid={`text-kpi-value-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}>{kpi.value}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5" data-testid={`text-kpi-sublabel-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}>{kpi.sublabel}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {entitySummaries.map((entity) => (
          <EntityCard key={entity.id} entity={entity} />
        ))}
      </div>
    </div>
  );
}
