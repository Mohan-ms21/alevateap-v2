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
  Plus,
  MoreHorizontal,
  ArrowUpDown,
  TrendingUp,
  CheckCircle2,
  Eye,
  Copy,
  ExternalLink,
  Ban,
} from "lucide-react";
import { profitCentersData, companyCodeScopes, formatNumber, formatDate, formatCurrencyValue } from "@/data/masterDataMockData";

type SortField = "profitCenterCode" | "description" | "segment" | "controllingArea" | "responsiblePerson" | "profitMargin" | "status";
type SortDir = "asc" | "desc";

function StatusBadge({ status }: { status: string }) {
  if (status === "active") {
    return <Badge variant="secondary" className="bg-[#16A34A]/10 text-[#16A34A] border-0 no-default-hover-elevate no-default-active-elevate">Active</Badge>;
  }
  if (status === "blocked") {
    return <Badge variant="secondary" className="bg-[#E53935]/10 text-[#E53935] border-0 no-default-hover-elevate no-default-active-elevate">Blocked</Badge>;
  }
  return <Badge variant="secondary" className="bg-[#6B7280]/10 text-[#6B7280] border-0 no-default-hover-elevate no-default-active-elevate">Inactive</Badge>;
}

export default function ProfitCentersList() {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [scope, setScope] = useState("all");
  const [quickView, setQuickView] = useState("all");
  const [sortField, setSortField] = useState<SortField>("profitCenterCode");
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
    let centers = [...profitCentersData];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      centers = centers.filter(
        c => c.profitCenterCode.toLowerCase().includes(term) || c.description.toLowerCase().includes(term)
      );
    }

    if (scope !== "all") {
      centers = centers.filter(c => c.companyCodes.includes(scope));
    }

    if (quickView === "active") {
      centers = centers.filter(c => c.status === "active");
    } else if (quickView === "inactive") {
      centers = centers.filter(c => c.status === "inactive");
    }

    centers.sort((a, b) => {
      let cmp = 0;
      if (sortField === "profitCenterCode") cmp = a.profitCenterCode.localeCompare(b.profitCenterCode);
      else if (sortField === "description") cmp = a.description.localeCompare(b.description);
      else if (sortField === "segment") cmp = a.segment.localeCompare(b.segment);
      else if (sortField === "controllingArea") cmp = a.controllingArea.localeCompare(b.controllingArea);
      else if (sortField === "responsiblePerson") cmp = a.responsiblePerson.localeCompare(b.responsiblePerson);
      else if (sortField === "profitMargin") cmp = a.profitMargin - b.profitMargin;
      else if (sortField === "status") cmp = a.status.localeCompare(b.status);
      return sortDir === "asc" ? cmp : -cmp;
    });

    return centers;
  }, [searchTerm, scope, quickView, sortField, sortDir]);

  const totalCenters = profitCentersData.length;
  const activeCenters = profitCentersData.filter(c => c.status === "active").length;
  const inactiveCenters = profitCentersData.filter(c => c.status === "inactive").length;
  const avgProfitMargin = profitCentersData.length > 0
    ? (profitCentersData.reduce((sum, c) => sum + c.profitMargin, 0) / profitCentersData.length).toFixed(1)
    : "0";

  const kpis = [
    { label: "Total Centers", value: formatNumber(totalCenters), sublabel: "From ERP", icon: TrendingUp, color: "text-foreground" },
    { label: "Active Centers", value: formatNumber(activeCenters), sublabel: "In use", icon: CheckCircle2, color: "text-foreground" },
    { label: "Avg Profit Margin", value: `${avgProfitMargin}%`, sublabel: "Across active", icon: TrendingUp, color: "text-foreground" },
    { label: "Inactive Centers", value: formatNumber(inactiveCenters), sublabel: "Legacy/Archived", icon: Ban, color: inactiveCenters > 0 ? "text-[#F59E0B]" : "text-[#16A34A]" },
  ];

  return (
    <div className="space-y-3" data-testid="page-profit-centers-list">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors flex items-center gap-1" data-testid="link-breadcrumb-master-data">
          <ChevronLeft className="h-3.5 w-3.5" />
          Master Data
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">Profit Centers</span>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-muted">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">Profit Centers</h1>
            <p className="text-muted-foreground text-sm">Profit center assignments for revenue tracking</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-[#16A34A]" />
            Last synced: Today, 09:00 AM
          </span>
          <Button variant="outline" data-testid="button-sync-erp">
            <RefreshCw className="h-4 w-4 mr-1.5" />
            Sync from ERP
          </Button>
          <Button variant="outline" data-testid="button-export">
            <Download className="h-4 w-4 mr-1.5" />
            Export
          </Button>
          <Button data-testid="button-request-new">
            <Plus className="h-4 w-4 mr-1.5" />
            Request New Center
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
            placeholder="Search by code or description..."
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
            <SelectItem value="all">All Centers</SelectItem>
            <SelectItem value="active">Active Only</SelectItem>
            <SelectItem value="inactive">Inactive Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("profitCenterCode")} data-testid="th-profit-center-code">
                <span className="flex items-center gap-1">Profit Center Code <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("description")} data-testid="th-description">
                <span className="flex items-center gap-1">Description <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("segment")} data-testid="th-segment">
                <span className="flex items-center gap-1">Segment <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("controllingArea")} data-testid="th-controlling-area">
                <span className="flex items-center gap-1">Controlling Area <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("responsiblePerson")} data-testid="th-responsible-person">
                <span className="flex items-center gap-1">Responsible Person <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead data-testid="th-budget">
                <span className="flex items-center gap-1">Budget</span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("profitMargin")} data-testid="th-profit-margin">
                <span className="flex items-center gap-1">Profit Margin % <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("status")} data-testid="th-status">
                <span className="flex items-center gap-1">Status <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCenters.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                  No profit centers found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredCenters.map((center) => (
                <TableRow
                  key={center.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/master-data/profit-centers/${center.id}`)}
                  data-testid={`row-center-${center.id}`}
                >
                  <TableCell>
                    <span className="font-mono font-semibold text-sm" data-testid={`text-center-code-${center.id}`}>{center.profitCenterCode}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{center.description}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{center.segment}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{center.controllingArea}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{center.responsiblePerson}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {center.budgetAmount != null ? formatCurrencyValue(center.budgetAmount) : "—"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={`text-sm font-semibold ${center.profitMargin > 0 ? "text-[#16A34A]" : center.profitMargin === 0 ? "text-muted-foreground" : "text-[#E53935]"}`}>
                      {center.profitMargin.toFixed(1)}%
                    </span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={center.status} />
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button size="icon" variant="ghost" data-testid={`button-actions-${center.id}`}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/master-data/profit-centers/${center.id}`); }}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                          <Copy className="h-4 w-4 mr-2" />
                          Copy Center Code
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                          <ExternalLink className="h-4 w-4 mr-2" />
                          View in ERP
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
        <span data-testid="text-results-count">Showing {filteredCenters.length} of {totalCenters} profit centers</span>
      </div>
    </div>
  );
}
