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
  AlertCircle,
  Clock,
  XCircle,
  ShieldAlert,
  Link2Off,
  Info,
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
    label: "Organisation",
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

interface HealthIssue {
  severity: "critical" | "warning" | "info";
  entityType: string;
  description: string;
  impact: string;
  actionLabel: string;
  actionPath: string;
}

function severityConfig(severity: HealthIssue["severity"]) {
  switch (severity) {
    case "critical":
      return { color: "text-[#E53935]", bg: "bg-[#E53935]/10", border: "border-[#E53935]/20", icon: AlertCircle };
    case "warning":
      return { color: "text-[#F59E0B]", bg: "bg-[#F59E0B]/10", border: "border-[#F59E0B]/20", icon: AlertTriangle };
    case "info":
      return { color: "text-[#3B82F6]", bg: "bg-[#3B82F6]/10", border: "border-[#3B82F6]/20", icon: AlertCircle };
  }
}

function HealthDisplay({ issues, totalRecords, lastSyncTime }: { issues: HealthIssue[]; totalRecords: number; lastSyncTime: string }) {
  if (issues.length === 0) {
    return (
      <Card className="p-6" data-testid="card-health-ok">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-md bg-[#16A34A]/10">
            <CheckCircle2 className="h-6 w-6 text-[#16A34A]" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold" data-testid="text-health-title">Master Data Health</h2>
            <p className="text-sm text-muted-foreground" data-testid="text-health-status">All systems operational</p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-6 flex-wrap">
          <div>
            <p className="text-2xl font-bold" data-testid="text-total-records">{formatNumber(totalRecords)}</p>
            <p className="text-xs text-muted-foreground">Total records</p>
          </div>
          <div>
            <p className="text-sm font-medium" data-testid="text-last-sync-time">{lastSyncTime}</p>
            <p className="text-xs text-muted-foreground">Last sync</p>
          </div>
          <div className="flex items-center gap-1 text-[#16A34A]">
            <CheckCircle2 className="h-4 w-4" />
            <span className="text-sm font-medium" data-testid="text-no-issues">No critical issues detected</span>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 flex-wrap">
          <Link href="/master-data/gl-accounts">
            <Button variant="outline" data-testid="button-view-details">View Details</Button>
          </Link>
          <Button variant="outline" data-testid="button-sync-all-health">
            <RefreshCw className="h-4 w-4 mr-1.5" />
            Sync All
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-5" data-testid="card-health-issues">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-md bg-[#E53935]/10">
          <AlertCircle className="h-5 w-5 text-[#E53935]" />
        </div>
        <div>
          <h2 className="text-base font-semibold" data-testid="text-issues-title">Master Data Issues Detected</h2>
          <p className="text-xs text-muted-foreground">{issues.length} issue{issues.length !== 1 ? "s" : ""} require attention</p>
        </div>
      </div>
      <div className="space-y-2">
        {issues.map((issue, idx) => {
          const cfg = severityConfig(issue.severity);
          const Icon = cfg.icon;
          return (
            <div
              key={idx}
              className={`flex items-center justify-between gap-3 p-3 rounded-md ${cfg.bg} border ${cfg.border}`}
              data-testid={`issue-row-${idx}`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <Icon className={`h-4 w-4 shrink-0 ${cfg.color}`} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs font-semibold uppercase ${cfg.color}`} data-testid={`text-issue-entity-${idx}`}>{issue.entityType}</span>
                    <span className="text-sm font-medium" data-testid={`text-issue-desc-${idx}`}>{issue.description}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5" data-testid={`text-issue-impact-${idx}`}>{issue.impact}</p>
                </div>
              </div>
              <Link href={issue.actionPath}>
                <Button variant="outline" size="sm" data-testid={`button-issue-action-${idx}`}>
                  {issue.actionLabel}
                </Button>
              </Link>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function SyncIssuesBanner({ totalErrors, totalUnmapped }: { totalErrors: number; totalUnmapped: number }) {
  if (totalErrors === 0 && totalUnmapped === 0) return null;

  return (
    <div
      className="flex items-center justify-between gap-3 p-4 rounded-md bg-[#3B82F6]/10 border border-[#3B82F6]/20"
      data-testid="banner-sync-issues"
    >
      <div className="flex items-center gap-3">
        <Info className="h-5 w-5 text-[#3B82F6] shrink-0" />
        <div>
          <p className="text-sm font-medium" data-testid="text-sync-issues-title">Sync Issues Detected</p>
          <p className="text-xs text-muted-foreground" data-testid="text-sync-issues-detail">
            {totalErrors > 0 && <span>{totalErrors} validation error{totalErrors !== 1 ? "s" : ""}</span>}
            {totalErrors > 0 && totalUnmapped > 0 && <span> and </span>}
            {totalUnmapped > 0 && <span>{totalUnmapped} unmapped code{totalUnmapped !== 1 ? "s" : ""}</span>}
            {" "}across entities
          </p>
        </div>
      </div>
      <Link href="/master-data/gl-accounts">
        <Button variant="outline" size="sm" data-testid="button-review-sync-issues">Review</Button>
      </Link>
    </div>
  );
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
        <Button variant="outline" size="sm" data-testid="button-review-budget-overruns">Review</Button>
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
  const [scope, setScope] = useState("all");

  const scopeLabel = scope === "all" ? "all entities" : scope;

  const totalRecords = useMemo(() => entitySummaries.reduce((s, e) => s + e.recordCount, 0), []);

  const totalErrors = useMemo(() => entitySummaries.reduce((s, e) => s + e.validationErrors, 0), []);
  const totalUnmapped = useMemo(() => entitySummaries.reduce((s, e) => s + e.unmappedCodes, 0), []);

  const ccOverrunCount = useMemo(() => {
    return costCentersData.filter(c => c.budgetAmount != null && c.budgetConsumed != null && c.budgetConsumed > c.budgetAmount).length;
  }, []);

  const healthIssues = useMemo(() => {
    const issues: HealthIssue[] = [];

    const staleEntities = entitySummaries.filter(e => e.lastSyncMinutesAgo > 360);
    staleEntities.forEach(e => {
      issues.push({
        severity: "warning",
        entityType: e.title,
        description: `Sync is stale (${e.lastSyncTime})`,
        impact: `${formatNumber(e.recordCount)} records may be outdated`,
        actionLabel: "Sync Now",
        actionPath: `/master-data/${e.slug}`,
      });
    });

    const expiredTaxCodes = taxCodesData.filter(t => t.status === "expired");
    if (expiredTaxCodes.length > 0) {
      issues.push({
        severity: "critical",
        entityType: "Tax Codes",
        description: `${expiredTaxCodes.length} expired tax code${expiredTaxCodes.length !== 1 ? "s" : ""} still in data`,
        impact: "Expired codes may cause invoice processing errors",
        actionLabel: "Review",
        actionPath: "/master-data/tax-codes",
      });
    }

    const staleCurrencies = currenciesData.filter(c => c.lastUpdatedMinutesAgo > 10080);
    if (staleCurrencies.length > 0) {
      issues.push({
        severity: "warning",
        entityType: "Currencies",
        description: `${staleCurrencies.length} stale exchange rate${staleCurrencies.length !== 1 ? "s" : ""} (>7 days old)`,
        impact: "Outdated rates may cause incorrect FX conversions",
        actionLabel: "Update Rates",
        actionPath: "/master-data/currencies",
      });
    }

    const blockedGLAccounts = glAccountsData.filter(a => a.accountStatus === "Blocked");
    if (blockedGLAccounts.length > 0) {
      issues.push({
        severity: "critical",
        entityType: "GL Accounts",
        description: `${blockedGLAccounts.length} blocked GL account${blockedGLAccounts.length !== 1 ? "s" : ""}`,
        impact: "Invoices cannot be posted to blocked accounts",
        actionLabel: "Review",
        actionPath: "/master-data/gl-accounts",
      });
    }

    const ccOverruns = costCentersData.filter(c => c.budgetAmount != null && c.budgetConsumed != null && c.budgetConsumed > c.budgetAmount);
    if (ccOverruns.length > 0) {
      issues.push({
        severity: "warning",
        entityType: "Cost Centers",
        description: `${ccOverruns.length} budget overrun${ccOverruns.length !== 1 ? "s" : ""} detected`,
        impact: "Spending exceeds allocated budget",
        actionLabel: "Review",
        actionPath: "/master-data/cost-centers",
      });
    }

    issues.sort((a, b) => {
      const order = { critical: 0, warning: 1, info: 2 };
      return order[a.severity] - order[b.severity];
    });

    return issues;
  }, []);

  const entityMap = useMemo(() => {
    const map = new Map<string, EntitySummary>();
    entitySummaries.forEach(e => map.set(e.slug, e));
    return map;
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

      <BudgetOverrunBanner overrunCount={ccOverrunCount} />
      <SyncIssuesBanner totalErrors={totalErrors} totalUnmapped={totalUnmapped} />

      <HealthDisplay issues={healthIssues} totalRecords={totalRecords} lastSyncTime="Today, 09:12 AM" />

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
