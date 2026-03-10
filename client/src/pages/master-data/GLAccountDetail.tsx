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
  ChevronLeft,
  Copy,
  MoreHorizontal,
  CheckCircle2,
  AlertTriangle,
  Wallet,
  TrendingUp,
  DollarSign,
  Building,
  Activity,
  Clock,
  Zap,
  Download,
  FileText,
  Lock,
  ArrowRight,
} from "lucide-react";
import { glAccountsData, costCentersData, formatCurrencyValue, formatNumber, formatDate } from "@/data/masterDataMockData";

type TabId = "overview" | "usage" | "activity";

const ERP_BADGE_COLORS: Record<string, string> = {
  SAP: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  Oracle: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  NetSuite: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300",
  D365: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  Infor: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
  Odoo: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
};

function LockedField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b last:border-b-0">
      <span className="text-sm text-muted-foreground flex items-center gap-1.5">
        <Lock className="h-3 w-3 text-muted-foreground/50" />
        {label}
      </span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

export default function GLAccountDetail() {
  const [, params] = useRoute("/master-data/gl-accounts/:accountId");
  const accountId = params?.accountId;
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [copiedId, setCopiedId] = useState(false);

  const account = glAccountsData.find(a => a.id === accountId);

  if (!account) {
    return (
      <div className="space-y-6" data-testid="page-gl-account-not-found">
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
    { id: "usage", label: "Usage Analytics" },
    { id: "activity", label: "Activity" },
  ];

  const kpis = [
    { label: "Usage YTD", value: formatNumber(account.usageYtd), sub: "postings", icon: TrendingUp },
    { label: "Posted Value YTD", value: formatCurrencyValue(account.postedValueYtd), sub: "", icon: DollarSign },
    { label: "Avg Transaction", value: formatCurrencyValue(account.avgTransaction), sub: "", icon: Activity },
    { label: "Entity Assignments", value: `${account.entityAssignments.length}`, sub: "entities", icon: Building },
  ];

  const statusColor = account.accountStatus === "Active"
    ? "bg-[#16A34A]/10 text-[#16A34A]"
    : account.accountStatus === "Blocked"
      ? "bg-[#E53935]/10 text-[#E53935]"
      : "bg-[#6B7280]/10 text-[#6B7280]";

  const erpBadgeColor = ERP_BADGE_COLORS[account.erpSystemId] || "bg-muted text-muted-foreground";

  return (
    <div className="space-y-6" data-testid="page-gl-account-detail">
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
              <Badge className={`${erpBadgeColor} border-0 no-default-hover-elevate no-default-active-elevate`} data-testid="badge-erp">
                {account.erpSystemId}
              </Badge>
              <Badge className={`${statusColor} border-0 no-default-hover-elevate no-default-active-elevate`} data-testid="badge-status">
                {account.accountStatus}
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm mt-0.5" data-testid="text-description">{account.description}</p>
            <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground flex-wrap">
              <span>{account.accountType}</span>
              <span>{account.accountGroup}</span>
              {account.validFrom && <span>Valid from {formatDate(account.validFrom)}</span>}
              {account.isControlAccount && (
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 no-default-hover-elevate no-default-active-elevate">
                  <AlertTriangle className="h-2.5 w-2.5 mr-0.5" />
                  Control Account
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" data-testid="button-export">
            <Download className="h-4 w-4 mr-1.5" />
            Export
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="outline" data-testid="button-more-actions">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem data-testid="menu-view-linked-invoices">
                <FileText className="h-4 w-4 mr-2" />
                View Linked Invoices
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-4" data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}>
            <div className="flex items-center gap-2 mb-1">
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
            </div>
            <p className="text-lg font-bold text-foreground">
              {kpi.value}
            </p>
            {kpi.sub && <p className="text-xs text-muted-foreground">{kpi.sub}</p>}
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" data-testid="tab-content-overview">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
                <CardTitle className="text-base">Account Identity</CardTitle>
                <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate">ERP Managed</Badge>
              </CardHeader>
              <CardContent>
                <LockedField label="Account Number" value={account.accountNumber} />
                <LockedField label="Description" value={account.description} />
                <LockedField label="Account Type" value={account.accountType} />
                <LockedField label="Account Group" value={account.accountGroup} />
                <LockedField label="Account Currency" value={account.accountCurrency || "\u2014"} />
                <LockedField label="Primary Company Code" value={account.primaryCompanyCode} />
                <LockedField label="Valid From" value={account.validFrom ? formatDate(account.validFrom) : "\u2014"} />
                <LockedField label="Valid To" value={account.validTo ? formatDate(account.validTo) : "No expiry"} />
                <LockedField label="Control Account" value={account.isControlAccount ? "Yes" : "No"} />
                {account.isControlAccount && (
                  <div className="flex items-center justify-between py-2.5 border-b last:border-b-0">
                    <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                      <AlertTriangle className="h-3 w-3 text-[#F59E0B]" />
                      Control Account Warning
                    </span>
                    <Badge variant="secondary" className="text-[10px] no-default-hover-elevate no-default-active-elevate bg-[#F59E0B]/10 text-[#F59E0B] border-0">
                      Restricted Posting
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Entity Assignments</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Entity Code</TableHead>
                      <TableHead>Entity Name</TableHead>
                      <TableHead>ERP</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {account.entityAssignments.map((entity) => (
                      <TableRow key={entity.entityCode} data-testid={`row-entity-${entity.entityCode}`}>
                        <TableCell className="font-mono text-sm font-medium">{entity.entityCode}</TableCell>
                        <TableCell className="text-sm">{entity.entityName}</TableCell>
                        <TableCell>
                          <Badge className={`${ERP_BADGE_COLORS[entity.erpSystemId] || "bg-muted text-muted-foreground"} border-0 no-default-hover-elevate no-default-active-elevate`}>
                            {entity.erpSystemId}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={`border-0 no-default-hover-elevate no-default-active-elevate ${entity.status === "Active" ? "bg-[#16A34A]/10 text-[#16A34A]" : "bg-[#E53935]/10 text-[#E53935]"}`}>
                            {entity.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Usage Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Postings YTD</span>
                  <span className="text-sm font-semibold">{formatNumber(account.usageYtd)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Posted Value YTD</span>
                  <span className="text-sm font-semibold">{formatCurrencyValue(account.postedValueYtd)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Avg Transaction</span>
                  <span className="text-sm font-semibold">{formatCurrencyValue(account.avgTransaction)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Last Used</span>
                  <span className="text-sm font-semibold">{account.lastUsed ? formatDate(account.lastUsed) : "\u2014"}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
                <CardTitle className="text-base">Recent Postings</CardTitle>
                {account.recentPostings.length > 0 && (
                  <span className="text-xs text-muted-foreground">{Math.min(account.recentPostings.length, 5)} most recent</span>
                )}
              </CardHeader>
              <CardContent>
                {account.recentPostings.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No recent postings</p>
                ) : (
                  <div className="space-y-3">
                    {account.recentPostings.slice(0, 5).map((posting, i) => (
                      <div key={i} className="flex items-center justify-between text-sm" data-testid={`posting-${i}`}>
                        <div>
                          <p className="font-mono text-xs font-medium">{posting.invoiceNumber}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(posting.date)}</p>
                        </div>
                        <span className="font-semibold">{formatCurrencyValue(posting.amount)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card data-testid="card-coding-dimension-links">
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Used With</CardTitle>
              </CardHeader>
              <CardContent>
                {account.topCostCenters && account.topCostCenters.length > 0 ? (
                  <div className="space-y-3">
                    {account.topCostCenters.slice(0, 3).map((cc) => {
                      const ccRecord = costCentersData.find(c => c.costCenterCode === cc.costCenterCode);
                      const ccId = ccRecord?.id || cc.costCenterCode;
                      return (
                      <div key={cc.costCenterCode} className="flex items-center justify-between text-sm" data-testid={`cc-link-${cc.costCenterCode}`}>
                        <div>
                          <Link href={`/master-data/cost-centers/${ccId}`} className="font-mono text-xs font-medium hover:underline">
                            {cc.costCenterCode}
                          </Link>
                          <p className="text-xs text-muted-foreground">{cc.description}</p>
                        </div>
                        <span className="text-xs text-muted-foreground">{cc.invoiceCount} invoices</span>
                      </div>
                      );
                    })}
                    <button
                      onClick={() => setActiveTab("usage")}
                      className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors mt-2"
                      data-testid="link-view-all-combinations"
                    >
                      View all combinations
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No linked cost centers</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === "usage" && (
        <div className="space-y-6" data-testid="tab-content-usage">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Posting History</CardTitle>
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
                        <TableCell className="text-sm font-semibold">{formatCurrencyValue(posting.amount)}</TableCell>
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
        <div className="space-y-6" data-testid="tab-content-activity">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Audit Trail</CardTitle>
            </CardHeader>
            <CardContent>
              {account.activity.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No activity recorded</p>
              ) : (
                <div className="space-y-0">
                  {account.activity.map((entry, i) => (
                    <div key={i} className="flex items-start gap-3 py-3 border-b last:border-b-0" data-testid={`activity-${i}`}>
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
