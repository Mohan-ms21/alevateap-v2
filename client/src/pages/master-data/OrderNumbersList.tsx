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
  Hash,
  AlertTriangle,
  CheckCircle2,
  Eye,
  Copy,
  ExternalLink,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { orderNumbersData, companyCodeScopes, formatNumber, formatCurrencyValue } from "@/data/masterDataMockData";

type SortField = "orderNumber" | "orderType" | "projectCode" | "responsiblePerson" | "budget" | "status";
type SortDir = "asc" | "desc";

function StatusBadge({ status }: { status: string }) {
  if (status === "active") {
    return <Badge variant="secondary" className="bg-[#16A34A]/10 text-[#16A34A] border-0 no-default-hover-elevate no-default-active-elevate">Active</Badge>;
  }
  if (status === "over_budget") {
    return <Badge variant="secondary" className="bg-[#E53935]/10 text-[#E53935] border-0 no-default-hover-elevate no-default-active-elevate">Over Budget</Badge>;
  }
  return <Badge variant="secondary" className="bg-[#6B7280]/10 text-[#6B7280] border-0 no-default-hover-elevate no-default-active-elevate">Closed</Badge>;
}

function OrderTypeBadge({ type }: { type: string }) {
  return <Badge variant="outline" className="no-default-hover-elevate no-default-active-elevate">{type}</Badge>;
}

export default function OrderNumbersList() {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [scope, setScope] = useState("all");
  const [quickView, setQuickView] = useState("all");
  const [sortField, setSortField] = useState<SortField>("orderNumber");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const filteredOrders = useMemo(() => {
    let orders = [...orderNumbersData];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      orders = orders.filter(
        o => o.orderNumber.includes(term) || o.description.toLowerCase().includes(term) || o.projectCode.toLowerCase().includes(term)
      );
    }

    if (scope !== "all") {
      orders = orders.filter(o => o.companyCodes.includes(scope));
    }

    if (quickView === "active") {
      orders = orders.filter(o => o.status === "active");
    } else if (quickView === "over_budget") {
      orders = orders.filter(o => o.status === "over_budget");
    } else if (quickView === "closed") {
      orders = orders.filter(o => o.status === "closed");
    }

    orders.sort((a, b) => {
      let cmp = 0;
      if (sortField === "orderNumber") cmp = a.orderNumber.localeCompare(b.orderNumber);
      else if (sortField === "orderType") cmp = a.orderType.localeCompare(b.orderType);
      else if (sortField === "projectCode") cmp = a.projectCode.localeCompare(b.projectCode);
      else if (sortField === "responsiblePerson") cmp = a.responsiblePerson.localeCompare(b.responsiblePerson);
      else if (sortField === "budget") cmp = a.budget - b.budget;
      else if (sortField === "status") cmp = a.status.localeCompare(b.status);
      return sortDir === "asc" ? cmp : -cmp;
    });

    return orders;
  }, [searchTerm, scope, quickView, sortField, sortDir]);

  const totalOrders = orderNumbersData.length;
  const activeProjects = orderNumbersData.filter(o => o.status === "active").length;
  const totalBudget = orderNumbersData.reduce((sum, o) => sum + o.budget, 0);
  const totalConsumed = orderNumbersData.reduce((sum, o) => sum + o.budgetConsumed, 0);
  const budgetUtilization = totalBudget > 0 ? Math.round((totalConsumed / totalBudget) * 100) : 0;
  const overBudgetOrders = orderNumbersData.filter(o => o.status === "over_budget").length;

  const kpis = [
    { label: "Total Orders", value: formatNumber(totalOrders), sublabel: "From ERP", icon: Hash, color: "text-foreground", filter: "all" },
    { label: "Active Projects", value: formatNumber(activeProjects), sublabel: "In progress", icon: TrendingUp, color: "text-foreground", filter: "active" },
    { label: "Budget Utilization", value: `${budgetUtilization}%`, sublabel: "Across all", icon: TrendingUp, color: budgetUtilization > 80 ? "text-[#F59E0B]" : "text-foreground", filter: "all" },
    { label: "Over-Budget", value: formatNumber(overBudgetOrders), sublabel: `${budgetUtilization}% consumed`, icon: AlertTriangle, color: overBudgetOrders > 0 ? "text-[#E53935]" : "text-[#16A34A]", filter: "over_budget" },
  ];

  return (
    <div className="space-y-3" data-testid="page-internal-orders-list">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors flex items-center gap-1" data-testid="link-breadcrumb-master-data">
          <ChevronLeft className="h-3.5 w-3.5" />
          Master Data
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">Internal Orders</span>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-muted">
            <Hash className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">Internal Orders</h1>
            <p className="text-muted-foreground text-sm">Internal order numbers for project tracking</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-[#16A34A]" />
            Last synced: Today, 09:12 AM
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
          <Card
            key={kpi.label}
            className="p-4 cursor-pointer hover-elevate"
            onClick={() => setQuickView(kpi.filter)}
            data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}
          >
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
            placeholder="Search by order number, description, or project..."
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
            <SelectItem value="all">All Orders</SelectItem>
            <SelectItem value="active">Active Only</SelectItem>
            <SelectItem value="over_budget">Over Budget Only</SelectItem>
            <SelectItem value="closed">Closed Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("orderNumber")} data-testid="th-order-number">
                <span className="flex items-center gap-1">Order Number <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("orderType")} data-testid="th-order-type">
                <span className="flex items-center gap-1">Order Type <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("projectCode")} data-testid="th-project-code">
                <span className="flex items-center gap-1">Project Code <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("responsiblePerson")} data-testid="th-responsible">
                <span className="flex items-center gap-1">Responsible <ArrowUpDown className="h-3 w-3" /></span>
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
            {filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  No orders found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order) => {
                const consumedPct = order.budget > 0 ? Math.round((order.budgetConsumed / order.budget) * 100) : 0;
                return (
                  <TableRow
                    key={order.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/master-data/internal-orders/${order.id}`)}
                    data-testid={`row-order-${order.id}`}
                  >
                    <TableCell>
                      <span className="font-mono font-semibold text-sm" data-testid={`text-order-number-${order.id}`}>{order.orderNumber}</span>
                    </TableCell>
                    <TableCell>
                      <OrderTypeBadge type={order.orderType} />
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-sm">{order.projectCode}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{order.responsiblePerson}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-medium">{formatCurrencyValue(order.budget)}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm ${consumedPct > 100 ? "text-[#E53935] font-semibold" : consumedPct > 80 ? "text-[#F59E0B]" : "text-muted-foreground"}`}>
                          {consumedPct}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={order.status} />
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button size="icon" variant="ghost" data-testid={`button-actions-${order.id}`}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/master-data/internal-orders/${order.id}`); }}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                            <Copy className="h-4 w-4 mr-2" />
                            Copy Order Number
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
        <span data-testid="text-results-count">Showing {filteredOrders.length} of {totalOrders} orders</span>
      </div>
    </div>
  );
}