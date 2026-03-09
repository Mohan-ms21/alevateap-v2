import { useState } from "react";
import { Link, useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  ChevronLeft,
  Copy,
  Edit,
  MoreHorizontal,
  Lock,
  ExternalLink,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Wallet,
  TrendingUp,
  DollarSign,
  Building,
  ShieldCheck,
  Activity,
  Clock,
  FileText,
  Zap,
  Info,
  Settings,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { glAccountsData, formatCurrencyValue, formatNumber, formatDate, entityCurrencyMap } from "@/data/masterDataMockData";
import { RequestERPChangeModal } from "@/components/RequestERPChangeModal";

type TabId = "overview" | "configuration" | "usage" | "activity";

function FieldSourceBadge({ source }: { source: "erp" | "insights" | "config" }) {
  if (source === "erp") {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant="secondary" className="text-[10px] gap-1 no-default-hover-elevate no-default-active-elevate cursor-help">
            <Lock className="h-3 w-3" />
            ERP-Managed
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="left" className="max-w-[260px]">
          <p className="text-xs">This data is synced from your ERP system and cannot be edited in Alevate. To change these values, update them in your ERP and sync again.</p>
        </TooltipContent>
      </Tooltip>
    );
  }
  if (source === "insights") {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant="secondary" className="text-[10px] gap-1 no-default-hover-elevate no-default-active-elevate cursor-help">
            <Info className="h-3 w-3" />
            Alevate Insights
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="left" className="max-w-[260px]">
          <p className="text-xs">This value is calculated by Alevate based on your invoice processing data. Updates automatically as new invoices are processed.</p>
        </TooltipContent>
      </Tooltip>
    );
  }
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge variant="secondary" className="text-[10px] gap-1 no-default-hover-elevate no-default-active-elevate cursor-help">
          <Settings className="h-3 w-3" />
          Alevate Config
        </Badge>
      </TooltipTrigger>
      <TooltipContent side="left" className="max-w-[260px]">
        <p className="text-xs">This field can be edited in Alevate and is used for insights and recommendations. Changes here do not sync back to your ERP.</p>
      </TooltipContent>
    </Tooltip>
  );
}

function LockedField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b last:border-b-0">
      <span className="text-sm text-muted-foreground flex items-center gap-1.5">
        <Lock className="h-3 w-3" />
        {label}
      </span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    active: { bg: "bg-[#DCFCE7]", text: "text-[#16A34A]", label: "Active" },
    inactive: { bg: "bg-[#F3F4F6]", text: "text-[#6B7280]", label: "Inactive" },
    blocked: { bg: "bg-[#FEE2E2]", text: "text-[#E53935]", label: "Blocked" },
    expired: { bg: "bg-[#FEF3C7]", text: "text-[#F59E0B]", label: "Expired" },
  };
  const c = config[status] || config.inactive;
  return (
    <Badge className={`${c.bg} ${c.text} border-0 no-default-hover-elevate no-default-active-elevate`} data-testid={`badge-status-${status}`}>
      {c.label}
    </Badge>
  );
}

function AccountTypePill({ type }: { type: string }) {
  const config: Record<string, { bg: string; text: string }> = {
    "P&L": { bg: "bg-[#DBEAFE]", text: "text-[#1D4ED8]" },
    "Balance Sheet": { bg: "bg-[#D1FAE5]", text: "text-[#059669]" },
    "Statistical": { bg: "bg-[#F3F4F6]", text: "text-[#6B7280]" },
  };
  const c = config[type] || config["Statistical"];
  return (
    <Badge className={`${c.bg} ${c.text} border-0 no-default-hover-elevate no-default-active-elevate`}>
      {type}
    </Badge>
  );
}

function ErpBadge({ erp }: { erp: string }) {
  const config: Record<string, { bg: string; text: string }> = {
    SAP: { bg: "bg-[#DBEAFE]", text: "text-[#0070F3]" },
    Oracle: { bg: "bg-[#FEE2E2]", text: "text-[#C74634]" },
    NetSuite: { bg: "bg-[#CFFAFE]", text: "text-[#009EDB]" },
    D365: { bg: "bg-[#F3F4F6]", text: "text-[#000000]" },
  };
  const c = config[erp] || { bg: "bg-[#F3F4F6]", text: "text-[#6B7280]" };
  return (
    <Badge className={`${c.bg} ${c.text} border-0 no-default-hover-elevate no-default-active-elevate`}>
      {erp}
    </Badge>
  );
}

export default function GLAccountDetail() {
  const [, params] = useRoute("/master-data/gl-accounts/:accountId");
  const accountId = params?.accountId;
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [copiedId, setCopiedId] = useState(false);
  const [erpChangeOpen, setErpChangeOpen] = useState(false);

  const account = glAccountsData.find(a => a.id === accountId);

  if (!account) {
    return (
      <div className="space-y-4" data-testid="page-gl-account-not-found">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/master-data/gl-accounts" className="hover:text-foreground transition-colors flex items-center gap-1">
            <ChevronLeft className="h-3.5 w-3.5" />
            GL Accounts
          </Link>
        </div>
        <div className="text-center py-16">
          <h2 className="text-lg font-semibold">Account Not Found</h2>
          <p className="text-muted-foreground mt-1">The GL account you're looking for doesn't exist.</p>
          <Link href="/master-data/gl-accounts">
            <Button variant="outline" className="mt-4">Back to GL Accounts</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(account.accountNumber);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const tabs: { id: TabId; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "configuration", label: "Configuration" },
    { id: "usage", label: "Usage Analytics" },
    { id: "activity", label: "Activity" },
  ];

  const kpis = [
    { label: "Usage YTD", value: formatNumber(account.usageYTD), sub: "postings", icon: TrendingUp },
    { label: "Posted Value YTD", value: formatCurrencyValue(account.postedValueYTD, "USD"), sub: "", icon: DollarSign },
    { label: "Avg Transaction", value: formatCurrencyValue(account.avgTransactionValue, "USD"), sub: "", icon: Activity },
    { label: "Entity Assignments", value: `${account.entityAssignments.length}`, sub: "entities", icon: Building },
    { label: "Validation", value: account.status === "blocked" ? "Issues" : "Passed", sub: "", icon: ShieldCheck },
  ];

  const validationChecks = [
    { label: "Account number format valid", passed: true },
    { label: "Mapped to Alevate category", passed: !!account.alevateMapping },
    { label: "Active in at least one entity", passed: account.entityAssignments.some(e => e.status === "active") },
  ];

  return (
    <div className="space-y-4" data-testid="page-gl-account-detail">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors" data-testid="link-breadcrumb-master-data">Master Data</Link>
        <span>/</span>
        <Link href="/master-data/gl-accounts" className="transition-colors" data-testid="link-breadcrumb-gl-accounts">GL Accounts</Link>
        <span>/</span>
        <span className="text-foreground font-medium">{account.accountNumber}</span>
      </div>

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center">
            <Wallet className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-semibold font-mono" data-testid="text-account-number">{account.accountNumber}</h1>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleCopy}
                data-testid="button-copy-account"
              >
                {copiedId ? <CheckCircle2 className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              </Button>
              <ErpBadge erp={account.erp} />
              <StatusPill status={account.status} />
              <AccountTypePill type={account.accountType} />
            </div>
            <p className="text-muted-foreground text-sm mt-0.5" data-testid="text-description">{account.description}</p>
            <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground flex-wrap">
              <span>{account.accountGroup}</span>
              <span>Valid from {formatDate(account.validFromDate)}</span>
              {account.isControlAccount && <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 no-default-hover-elevate no-default-active-elevate">Control Account</Badge>}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setErpChangeOpen(true)} data-testid="button-request-erp-change">
            <Lock className="h-4 w-4 mr-1.5" />
            Request ERP Change
          </Button>
          <Button variant="outline" data-testid="button-edit">
            <Edit className="h-4 w-4 mr-1.5" />
            Edit
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="outline" data-testid="button-more-actions">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem data-testid="menu-view-erp">
                <ExternalLink className="h-4 w-4 mr-2" />
                View in ERP
              </DropdownMenuItem>
              <DropdownMenuItem data-testid="menu-run-validation">
                <ShieldCheck className="h-4 w-4 mr-2" />
                Run Validation
              </DropdownMenuItem>
              <DropdownMenuItem data-testid="menu-view-postings">
                <FileText className="h-4 w-4 mr-2" />
                View All Postings
              </DropdownMenuItem>
              <DropdownMenuItem data-testid="menu-duplicate">
                <Copy className="h-4 w-4 mr-2" />
                Duplicate Account
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <RequestERPChangeModal
        open={erpChangeOpen}
        onOpenChange={setErpChangeOpen}
        entityType="GL Account"
        entityId={account.accountNumber}
      />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-3" data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}>
            <div className="flex items-center gap-1.5 mb-0.5">
              <kpi.icon className="h-3.5 w-3.5 text-muted-foreground" />
              <p className="text-[11px] font-medium text-muted-foreground">{kpi.label}</p>
            </div>
            <p className={`text-base font-bold ${kpi.label === "Validation" && account.status === "blocked" ? "text-[#E53935]" : "text-foreground"}`}>
              {kpi.value}
            </p>
            {kpi.sub && <p className="text-[11px] text-muted-foreground">{kpi.sub}</p>}
          </Card>
        ))}
      </div>

      <div className="border-b sticky top-0 bg-background z-50">
        <nav className="flex gap-0" data-testid="tab-bar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors relative ${
                activeTab === tab.id
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid={`tab-${tab.id}`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FA1468]" />
              )}
            </button>
          ))}
        </nav>
      </div>

      {activeTab === "overview" && (
        <div className="space-y-4 max-w-4xl" data-testid="tab-content-overview">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Account Identity</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <LockedField label="Account Number" value={account.accountNumber} />
              <LockedField label="Description" value={account.description} />
              <LockedField label="Account Type" value={account.accountType} />
              <LockedField label="Account Group" value={account.accountGroup} />
              <LockedField label="Primary Entity Code" value={account.companyCode} />
              <LockedField label="Status" value={account.status === "active" ? "Active" : account.status === "blocked" ? "Blocked" : "Inactive"} />
              <LockedField label="Valid From → To" value={`${formatDate(account.validFromDate)} → ${account.validToDate ? formatDate(account.validToDate) : "No expiry"}`} />
              {account.isControlAccount && <LockedField label="Offset Account" value={account.reconciliationAccount || "N/A"} />}
            </CardContent>
          </Card>

          {account.accountType === "P&L" && account.budgetAmount !== null && account.budgetConsumed !== null && (
            <Card data-testid="card-budget-configuration">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
                <CardTitle className="text-base">Budget Configuration</CardTitle>
                <FieldSourceBadge source="erp" />
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                    <Lock className="h-3 w-3" />
                    Budget Amount
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold" data-testid="text-budget-amount">{formatCurrencyValue(account.budgetAmount, "USD")}</span>
                    <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">{account.budgetPeriod ? account.budgetPeriod.charAt(0).toUpperCase() + account.budgetPeriod.slice(1) : "Annual"}</Badge>
                  </div>
                </div>
                {(() => {
                  const pct = Math.round((account.budgetConsumed! / account.budgetAmount!) * 100);
                  const colorClass = pct > 100 ? "text-[#E53935]" : pct >= 80 ? "text-[#F59E0B]" : "text-[#16A34A]";
                  const barColor = pct > 100 ? "[&>div]:bg-[#E53935]" : pct >= 80 ? "[&>div]:bg-[#F59E0B]" : "[&>div]:bg-[#16A34A]";
                  const remaining = account.budgetAmount! - account.budgetConsumed!;
                  return (
                    <>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                          <Lock className="h-3 w-3" />
                          Consumed
                        </span>
                        <span className={`text-sm font-semibold ${colorClass}`} data-testid="text-budget-consumed">
                          {formatCurrencyValue(account.budgetConsumed!, "USD")} ({pct}%)
                        </span>
                      </div>
                      <Progress value={Math.min(pct, 100)} className={`h-2 ${barColor}`} data-testid="progress-budget" />
                      <div className="flex items-center justify-between py-1">
                        <span className="text-sm text-muted-foreground">Remaining</span>
                        <span className={`text-sm font-semibold ${remaining < 0 ? "text-[#E53935]" : "text-foreground"}`} data-testid="text-budget-remaining">
                          {remaining < 0 ? `-${formatCurrencyValue(Math.abs(remaining), "USD")}` : formatCurrencyValue(remaining, "USD")}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                          <Lock className="h-3 w-3" />
                          Budget Period
                        </span>
                        <span className="text-sm font-semibold" data-testid="text-budget-period">Jan 1 – Dec 31, 2026</span>
                      </div>
                    </>
                  );
                })()}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Entity Assignments</CardTitle>
              <span className="text-xs text-muted-foreground">({account.entityAssignments.length} entities)</span>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Entity</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>ERP</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Currency</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {account.entityAssignments.map((entity) => (
                    <TableRow key={entity.code} data-testid={`row-entity-${entity.code}`}>
                      <TableCell className="font-mono text-sm font-medium">{entity.code}</TableCell>
                      <TableCell className="text-sm">{entity.name}</TableCell>
                      <TableCell><ErpBadge erp={entity.erp} /></TableCell>
                      <TableCell><StatusPill status={entity.status} /></TableCell>
                      <TableCell className="text-sm font-medium">{entityCurrencyMap[entity.code] || "USD"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Posting Configuration</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <LockedField label="Tax Category" value={account.taxCategory} />
              <LockedField label="Posting Restrictions" value={account.postingRestrictions} />
              <LockedField label="Currency Restrictions" value={account.currencyRestrictions} />
              <LockedField label="Control Account" value={account.isControlAccount ? "Yes" : "No"} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Usage Summary</CardTitle>
              <FieldSourceBadge source="insights" />
            </CardHeader>
            <CardContent className="space-y-0">
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Postings YTD</span>
                <span className="text-sm font-semibold">{formatNumber(account.usageYTD)}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Posted Value YTD</span>
                <span className="text-sm font-semibold">{formatCurrencyValue(account.postedValueYTD, "USD")}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-muted-foreground">Avg Transaction</span>
                <span className="text-sm font-semibold">{formatCurrencyValue(account.avgTransactionValue, "USD")}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-muted-foreground">Last Used</span>
                <span className="text-sm font-semibold">{formatDate(account.lastUsedDate)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Validation Status</CardTitle>
              <FieldSourceBadge source="insights" />
            </CardHeader>
            <CardContent className="space-y-2">
              {validationChecks.map((check) => (
                <div key={check.label} className="flex items-center gap-2" data-testid={`validation-${check.label.toLowerCase().replace(/\s+/g, '-')}`}>
                  {check.passed ? (
                    <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                  ) : (
                    <XCircle className="h-4 w-4 text-[#E53935]" />
                  )}
                  <span className="text-sm">{check.label}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Recent Postings</CardTitle>
              <FieldSourceBadge source="insights" />
            </CardHeader>
            <CardContent>
              {account.recentPostings.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No recent postings</p>
              ) : (
                <div className="space-y-2">
                  {account.recentPostings.slice(0, 5).map((posting, i) => (
                    <div key={i} className="flex items-center justify-between text-sm py-1 border-b last:border-b-0" data-testid={`posting-${i}`}>
                      <div>
                        <p className="font-mono text-xs font-medium">{posting.invoiceNumber}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(posting.date)}</p>
                      </div>
                      <span className="font-semibold">{formatCurrencyValue(posting.amount, "USD")}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "configuration" && (
        <div className="space-y-4 max-w-4xl" data-testid="tab-content-configuration">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">ERP Configuration</CardTitle>
              <FieldSourceBadge source="erp" />
            </CardHeader>
            <CardContent>
              <LockedField label="ERP System" value={account.erp} />
              <LockedField label="Account Number" value={account.accountNumber} />
              <LockedField label="Account Group" value={account.accountGroup} />
              <LockedField label="Account Type" value={account.accountType} />
              <LockedField label="Tax Category" value={account.taxCategory} />
              <LockedField label="Posting Restrictions" value={account.postingRestrictions} />
              <LockedField label="Currency Restrictions" value={account.currencyRestrictions} />
              <LockedField label="Control Account" value={account.isControlAccount ? "Yes" : "No"} />
              {account.reconciliationAccount && <LockedField label="Offset Account" value={account.reconciliationAccount} />}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Alevate Mapping</CardTitle>
              <FieldSourceBadge source="config" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-muted-foreground">Alevate Category</span>
                <span className="text-sm font-medium">{account.alevateMapping || "Not mapped"}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-t">
                <span className="text-sm text-muted-foreground">Created Date</span>
                <span className="text-sm font-medium">{formatDate(account.createdDate)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "usage" && (
        <div className="space-y-4 max-w-4xl" data-testid="tab-content-usage">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
              <CardTitle className="text-base">Posting History</CardTitle>
              <FieldSourceBadge source="insights" />
            </CardHeader>
            <CardContent>
              {account.recentPostings.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No posting history available</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice / Document</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Posted By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {account.recentPostings.map((posting, i) => (
                      <TableRow key={i} data-testid={`row-posting-${i}`}>
                        <TableCell className="font-mono text-sm">{posting.invoiceNumber}</TableCell>
                        <TableCell className="text-sm">{formatDate(posting.date)}</TableCell>
                        <TableCell className="text-sm font-semibold">{formatCurrencyValue(posting.amount, "USD")}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{posting.postedBy}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "activity" && (
        <div className="space-y-4 max-w-4xl" data-testid="tab-content-activity">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Audit Trail</CardTitle>
            </CardHeader>
            <CardContent>
              {account.activity.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No activity recorded</p>
              ) : (
                <div className="space-y-0">
                  {account.activity.map((entry, i) => (
                    <div key={i} className="flex items-start gap-3 py-2.5 border-b last:border-b-0" data-testid={`activity-${i}`}>
                      <div className="mt-0.5 h-8 w-8 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                        {entry.action.includes("Sync") ? <Zap className="h-4 w-4" /> :
                         entry.action.includes("Blocked") ? <AlertTriangle className="h-4 w-4 text-[#E53935]" /> :
                         <Activity className="h-4 w-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <p className="text-sm font-medium">{entry.action}</p>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(entry.date)}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{entry.details}</p>
                        <p className="text-xs text-muted-foreground">by {entry.user}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
