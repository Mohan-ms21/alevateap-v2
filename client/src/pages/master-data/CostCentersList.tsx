import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  Search,
  Download,
  RefreshCw,
  Globe,
  ChevronLeft,
  MoreHorizontal,
  ArrowUpDown,
  Building,
  CheckCircle2,
  Eye,
  AlertTriangle,
  Clock,
  FileText,
} from "lucide-react";
import { costCentersData, companyCodeScopes, formatNumber, formatDate, formatCurrencyValue } from "@/data/masterDataMockData";
import type { CostCenterRecord } from "@/data/masterDataMockData";

type SortField = "costCenterCode" | "description" | "department" | "responsiblePerson" | "costCenterStatus" | "lastUsed" | "erpSystemId";
type SortDir = "asc" | "desc";
type FilterView = "all" | "active" | "inactive" | "stale" | "overbudget";

function isStale(center: CostCenterRecord): boolean {
  if (!center.lastUsed) return true;
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  return new Date(center.lastUsed) < ninetyDaysAgo;
}

function ErpBadge({ erp }: { erp: string }) {
  const colorMap: Record<string, string> = {
    SAP: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    Oracle: "bg-red-500/10 text-red-600 dark:text-red-400",
    NetSuite: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
    D365: "bg-green-500/10 text-green-600 dark:text-green-400",
    Infor: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    Odoo: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  };
  const classes = colorMap[erp] || "bg-muted text-muted-foreground";
  return <Badge variant="secondary" className={`${classes} border-0 no-default-hover-elevate no-default-active-elevate`}>{erp}</Badge>;
}

function StatusBadge({ center }: { center: CostCenterRecord }) {
  if (isStale(center)) {
    return <Badge variant="secondary" className="bg-[#F59E0B]/10 text-[#F59E0B] border-0 no-default-hover-elevate no-default-active-elevate">Stale</Badge>;
  }
  if (center.costCenterStatus === "Active") {
    return <Badge variant="secondary" className="bg-[#16A34A]/10 text-[#16A34A] border-0 no-default-hover-elevate no-default-active-elevate">Active</Badge>;
  }
  return <Badge variant="secondary" className="bg-[#6B7280]/10 text-[#6B7280] border-0 no-default-hover-elevate no-default-active-elevate">Inactive</Badge>;
}

export default function CostCentersList() {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [scope, setScope] = useState("all");
  const [filterView, setFilterView] = useState<FilterView>("all");
  const [sortField, setSortField] = useState<SortField>("costCenterCode");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const filteredCenters = useMemo(() => {
    let centers = [...costCentersData];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      centers = centers.filter(
        c => c.costCenterCode.toLowerCase().includes(term) || c.description.toLowerCase().includes(term)
      );
    }

    if (scope !== "all") {
      centers = centers.filter(c =>
        c.entityAssignments.some(ea => ea.entityCode === scope)
      );
    }

    if (filterView === "active") {
      centers = centers.filter(c => c.costCenterStatus === "Active" && !isStale(c));
    } else if (filterView === "inactive") {
      centers = centers.filter(c => c.costCenterStatus === "Inactive");
    } else if (filterView === "stale") {
      centers = centers.filter(c => isStale(c));
    } else if (filterView === "overbudget") {
      centers = centers.filter(c => c.budgetAmount != null && c.budgetConsumed != null && c.budgetConsumed > c.budgetAmount);
    }

    centers.sort((a, b) => {
      let cmp = 0;
      if (sortField === "costCenterCode") cmp = a.costCenterCode.localeCompare(b.costCenterCode);
      else if (sortField === "description") cmp = a.description.localeCompare(b.description);
      else if (sortField === "department") cmp = a.department.localeCompare(b.department);
      else if (sortField === "responsiblePerson") cmp = (a.responsiblePerson || "").localeCompare(b.responsiblePerson || "");
      else if (sortField === "costCenterStatus") cmp = a.costCenterStatus.localeCompare(b.costCenterStatus);
      else if (sortField === "lastUsed") cmp = (a.lastUsed || "").localeCompare(b.lastUsed || "");
      else if (sortField === "erpSystemId") cmp = a.erpSystemId.localeCompare(b.erpSystemId);
      return sortDir === "asc" ? cmp : -cmp;
    });

    return centers;
  }, [searchTerm, scope, filterView, sortField, sortDir]);

  const totalCenters = costCentersData.length;
  const activeCenters = costCentersData.filter(c => c.costCenterStatus === "Active").length;
  const budgetOverruns = costCentersData.filter(c => c.budgetAmount != null && c.budgetConsumed != null && c.budgetConsumed > c.budgetAmount).length;
  const staleCenters = costCentersData.filter(c => isStale(c)).length;

  const kpis = [
    { label: "Total Centers", value: formatNumber(totalCenters), sublabel: "From ERP", icon: Building, color: "text-foreground" },
    { label: "Active Centers", value: formatNumber(activeCenters), sublabel: "In use", icon: CheckCircle2, color: "text-foreground" },
    { label: "Budget Overruns", value: budgetOverruns > 0 ? formatNumber(budgetOverruns) : "0", sublabel: "Over budget", icon: AlertTriangle, color: budgetOverruns > 0 ? "text-[#E53935]" : "text-[#16A34A]" },
    { label: "Stale Centers", value: formatNumber(staleCenters), sublabel: "No postings in 90d", icon: Clock, color: staleCenters > 0 ? "text-[#F59E0B]" : "text-[#16A34A]" },
  ];

  return (
    <div className="space-y-6" data-testid="page-cost-centers-list">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors flex items-center gap-1" data-testid="link-breadcrumb-master-data">
          <ChevronLeft className="h-3.5 w-3.5" />
          Master Data
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">Cost Centers</span>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-muted">
            <Building className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">Cost Centers</h1>
            <p className="text-muted-foreground text-sm">Cost center allocations for expense tracking</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-[#16A34A]" />
            Last synced: Today, 08:30 AM
          </span>
          <Button variant="outline" data-testid="button-sync-now">
            <RefreshCw className="h-4 w-4 mr-1.5" />
            Sync Now
          </Button>
          <Button variant="outline" data-testid="button-export">
            <Download className="h-4 w-4 mr-1.5" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-4" data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}>
            <div className="flex items-center gap-2 mb-1">
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
            </div>
            <p className={`text-xl font-bold ${kpi.color}`}>{kpi.value}</p>
            <p className="text-xs text-muted-foreground">{kpi.sublabel}</p>
          </Card>
        ))}
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by cost center code or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-muted-foreground" />
          <Select value={scope} onValueChange={setScope}>
            <SelectTrigger className="w-[200px]" data-testid="select-scope">
              <SelectValue placeholder="All Company Codes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Company Codes</SelectItem>
              {companyCodeScopes.map(c => (
                <SelectItem key={c.code} value={c.code}>{c.code} - {c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Select value={filterView} onValueChange={(v) => setFilterView(v as FilterView)}>
          <SelectTrigger className="w-[180px]" data-testid="select-filter-view">
            <SelectValue placeholder="All Centers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Centers</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="stale">Stale</SelectItem>
            <SelectItem value="overbudget">Over Budget</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("costCenterCode")} data-testid="th-cost-center-code">
                <span className="flex items-center gap-1">Cost Center Code <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("description")} data-testid="th-description">
                <span className="flex items-center gap-1">Description <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("erpSystemId")} data-testid="th-erp">
                <span className="flex items-center gap-1">ERP <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("department")} data-testid="th-department">
                <span className="flex items-center gap-1">Department <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("responsiblePerson")} data-testid="th-responsible-person">
                <span className="flex items-center gap-1">Responsible Person <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead data-testid="th-company-codes">Company Codes</TableHead>
              <TableHead data-testid="th-budget">Budget</TableHead>
              <TableHead data-testid="th-consumed">Consumed</TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("costCenterStatus")} data-testid="th-status">
                <span className="flex items-center gap-1">Status <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("lastUsed")} data-testid="th-last-used">
                <span className="flex items-center gap-1">Last Used <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCenters.length === 0 ? (
              <TableRow>
                <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">
                  No cost centers found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredCenters.map((center) => (
                <TableRow
                  key={center.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/master-data/cost-centers/${center.id}`)}
                  data-testid={`row-center-${center.id}`}
                >
                  <TableCell>
                    <span className="font-mono font-semibold text-sm" data-testid={`text-center-code-${center.id}`}>{center.costCenterCode}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{center.description}</span>
                  </TableCell>
                  <TableCell>
                    <ErpBadge erp={center.erpSystemId} />
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{center.department}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{center.responsiblePerson || "—"}</span>
                  </TableCell>
                  <TableCell>
                    {(() => {
                      const codes = center.entityAssignments.map(e => e.entityCode);
                      const display = codes.slice(0, 2).join(", ");
                      return (
                        <span className="text-sm text-muted-foreground">
                          {display}{codes.length > 2 ? ` +${codes.length - 2} more` : ""}
                        </span>
                      );
                    })()}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{center.budgetAmount != null ? formatCurrencyValue(center.budgetAmount) : "—"}</span>
                  </TableCell>
                  <TableCell>
                    {center.budgetAmount != null && center.budgetConsumed != null ? (
                      <span className={`text-sm font-medium ${center.budgetConsumed > center.budgetAmount ? "text-[#E53935]" : ""}`}>
                        {formatCurrencyValue(center.budgetConsumed)}
                        {center.budgetConsumed > center.budgetAmount && (
                          <AlertTriangle className="h-3 w-3 inline ml-1 text-[#E53935]" />
                        )}
                      </span>
                    ) : (
                      <span className="text-sm">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <StatusBadge center={center} />
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{center.lastUsed ? formatDate(center.lastUsed) : "—"}</span>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button size="icon" variant="ghost" data-testid={`button-actions-${center.id}`}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/master-data/cost-centers/${center.id}`); }} data-testid={`action-view-detail-${center.id}`}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Cost Center Detail
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => e.stopPropagation()} data-testid={`action-view-invoices-${center.id}`}>
                          <FileText className="h-4 w-4 mr-2" />
                          View Linked Invoices
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span data-testid="text-results-count">Showing {filteredCenters.length} of {totalCenters} cost centers</span>
      </div>
    </div>
  );
}
