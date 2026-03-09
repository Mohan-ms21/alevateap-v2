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
  Network,
  AlertTriangle,
  CheckCircle2,
  Eye,
  Copy,
  ExternalLink,
  FolderTree,
  TrendingUp,
} from "lucide-react";
import { wbsElementsData, companyCodeScopes, formatNumber, formatCurrencyValue, formatDate } from "@/data/masterDataMockData";

type SortField = "wbsCode" | "description" | "hierarchyLevel" | "responsiblePM" | "budget" | "status";
type SortDir = "asc" | "desc";

function StatusBadge({ status }: { status: string }) {
  if (status === "active") {
    return <Badge variant="secondary" className="bg-[#16A34A]/10 text-[#16A34A] border-0 no-default-hover-elevate no-default-active-elevate">Active</Badge>;
  }
  if (status === "completed") {
    return <Badge variant="secondary" className="bg-[#6B7280]/10 text-[#6B7280] border-0 no-default-hover-elevate no-default-active-elevate">Completed</Badge>;
  }
  if (status === "on_hold") {
    return <Badge variant="secondary" className="bg-[#F59E0B]/10 text-[#F59E0B] border-0 no-default-hover-elevate no-default-active-elevate">On Hold</Badge>;
  }
  if (status === "critical") {
    return <Badge variant="secondary" className="bg-[#E53935]/10 text-[#E53935] border-0 no-default-hover-elevate no-default-active-elevate">Critical</Badge>;
  }
  return <Badge variant="secondary" className="bg-[#6B7280]/10 text-[#6B7280] border-0 no-default-hover-elevate no-default-active-elevate">{status}</Badge>;
}

export default function WBSElementsList() {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [scope, setScope] = useState("all");
  const [quickView, setQuickView] = useState("all");
  const [sortField, setSortField] = useState<SortField>("wbsCode");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const filteredElements = useMemo(() => {
    let elements = [...wbsElementsData];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      elements = elements.filter(
        e => e.wbsCode.toLowerCase().includes(term) || e.description.toLowerCase().includes(term) || e.responsiblePM.toLowerCase().includes(term)
      );
    }

    if (scope !== "all") {
      elements = elements.filter(e => e.companyCodes.includes(scope));
    }

    if (quickView === "active") {
      elements = elements.filter(e => e.status === "active");
    } else if (quickView === "critical") {
      elements = elements.filter(e => e.status === "critical");
    } else if (quickView === "on_hold") {
      elements = elements.filter(e => e.status === "on_hold");
    } else if (quickView === "completed") {
      elements = elements.filter(e => e.status === "completed");
    } else if (quickView === "level1") {
      elements = elements.filter(e => e.hierarchyLevel === 1);
    }

    elements.sort((a, b) => {
      let cmp = 0;
      if (sortField === "wbsCode") cmp = a.wbsCode.localeCompare(b.wbsCode);
      else if (sortField === "description") cmp = a.description.localeCompare(b.description);
      else if (sortField === "hierarchyLevel") cmp = a.hierarchyLevel - b.hierarchyLevel;
      else if (sortField === "responsiblePM") cmp = a.responsiblePM.localeCompare(b.responsiblePM);
      else if (sortField === "budget") cmp = a.budget - b.budget;
      else if (sortField === "status") cmp = a.status.localeCompare(b.status);
      return sortDir === "asc" ? cmp : -cmp;
    });

    return elements;
  }, [searchTerm, scope, quickView, sortField, sortDir]);

  const totalElements = wbsElementsData.length;
  const activeProjects = wbsElementsData.filter(e => e.status === "active").length;
  const totalBudget = wbsElementsData.reduce((sum, e) => sum + e.budget, 0);
  const totalConsumed = wbsElementsData.reduce((sum, e) => sum + e.budgetConsumed, 0);
  const budgetConsumedPct = totalBudget > 0 ? Math.round((totalConsumed / totalBudget) * 100) : 0;
  const criticalItems = wbsElementsData.filter(e => e.status === "critical").length;

  const kpis = [
    { label: "Total WBS", value: formatNumber(totalElements), sublabel: "From ERP", icon: Network, color: "text-foreground" },
    { label: "Active Projects", value: formatNumber(activeProjects), sublabel: "In progress", icon: FolderTree, color: "text-foreground" },
    { label: "Budget Consumed", value: `${budgetConsumedPct}%`, sublabel: "Across active", icon: TrendingUp, color: budgetConsumedPct > 80 ? "text-[#F59E0B]" : "text-foreground" },
    { label: "Critical Path", value: formatNumber(criticalItems), sublabel: "On critical path", icon: AlertTriangle, color: criticalItems > 0 ? "text-[#E53935]" : "text-[#16A34A]" },
  ];

  return (
    <div className="space-y-6" data-testid="page-wbs-elements-list">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors flex items-center gap-1" data-testid="link-breadcrumb-master-data">
          <ChevronLeft className="h-3.5 w-3.5" />
          Master Data
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">WBS Elements</span>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-muted">
            <Network className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">WBS Elements</h1>
            <p className="text-muted-foreground text-sm">Work Breakdown Structure elements for projects</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-[#16A34A]" />
            Last synced: Yesterday, 11:45 PM
          </span>
          <Button variant="outline" data-testid="button-sync-erp">
            <RefreshCw className="h-4 w-4 mr-1.5" />
            Sync from ERP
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
            placeholder="Search by WBS code, description, or PM..."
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
        <Select value={quickView} onValueChange={setQuickView}>
          <SelectTrigger className="w-[180px]" data-testid="select-quick-view">
            <SelectValue placeholder="Quick View" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Elements</SelectItem>
            <SelectItem value="active">Active Only</SelectItem>
            <SelectItem value="critical">Critical Only</SelectItem>
            <SelectItem value="on_hold">On Hold Only</SelectItem>
            <SelectItem value="completed">Completed Only</SelectItem>
            <SelectItem value="level1">Top-Level Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("wbsCode")} data-testid="th-wbs-code">
                <span className="flex items-center gap-1">WBS Code <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("description")} data-testid="th-description">
                <span className="flex items-center gap-1">Description <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("hierarchyLevel")} data-testid="th-level">
                <span className="flex items-center gap-1">Level <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead>Parent WBS</TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("responsiblePM")} data-testid="th-pm">
                <span className="flex items-center gap-1">PM <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("budget")} data-testid="th-budget">
                <span className="flex items-center gap-1">Budget <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead>Consumed</TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("status")} data-testid="th-status">
                <span className="flex items-center gap-1">Status <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredElements.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                  No WBS elements found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredElements.map((element) => {
                const consumedPct = element.budget > 0 ? Math.round((element.budgetConsumed / element.budget) * 100) : 0;
                return (
                  <TableRow
                    key={element.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/master-data/wbs-elements/${element.id}`)}
                    data-testid={`row-wbs-${element.id}`}
                  >
                    <TableCell>
                      <span className="font-mono font-semibold text-sm" data-testid={`text-wbs-code-${element.id}`}>{element.wbsCode}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{element.description}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="no-default-hover-elevate no-default-active-elevate">L{element.hierarchyLevel}</Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground font-mono">{element.parentWBS || "—"}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{element.responsiblePM}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-medium">{formatCurrencyValue(element.budget)}</span>
                    </TableCell>
                    <TableCell>
                      <span className={`text-sm font-medium ${consumedPct > 90 ? "text-[#E53935]" : consumedPct > 75 ? "text-[#F59E0B]" : "text-foreground"}`}>
                        {formatCurrencyValue(element.budgetConsumed)} ({consumedPct}%)
                      </span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={element.status} />
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button size="icon" variant="ghost" data-testid={`button-actions-${element.id}`}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/master-data/wbs-elements/${element.id}`); }}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                            <Copy className="h-4 w-4 mr-2" />
                            Copy WBS Code
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                            <ExternalLink className="h-4 w-4 mr-2" />
                            View in ERP
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span data-testid="text-results-count">Showing {filteredElements.length} of {totalElements} WBS elements</span>
      </div>
    </div>
  );
}
