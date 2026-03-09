import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Search,
  Download,
  RefreshCw,
  ChevronLeft,
  Plus,
  MoreHorizontal,
  ArrowUpDown,
  CreditCard,
  CheckCircle2,
  Eye,
  Copy,
  ExternalLink,
  Trash2,
  Edit,
  Globe,
  Zap,
  Clock,
} from "lucide-react";
import { paymentMethodsData, companyCodeScopes, formatNumber, formatCurrencyValue } from "@/data/masterDataMockData";
import type { DataSource } from "@/data/masterDataMockData";

type SortField = "code" | "name" | "source" | "region" | "processingDays" | "usageYTD";
type SortDir = "asc" | "desc";

function SourceBadge({ source }: { source: DataSource }) {
  if (source === "erp") {
    return <Badge variant="secondary" className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-0 no-default-hover-elevate no-default-active-elevate">ERP</Badge>;
  }
  if (source === "alevate_catalog") {
    return <Badge variant="secondary" className="bg-[#6B7280]/10 text-[#6B7280] border-0 no-default-hover-elevate no-default-active-elevate">Catalog</Badge>;
  }
  return <Badge variant="secondary" className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-0 no-default-hover-elevate no-default-active-elevate">Custom</Badge>;
}

function StatusBadge({ status }: { status: string }) {
  if (status === "active") {
    return <Badge variant="secondary" className="bg-[#16A34A]/10 text-[#16A34A] border-0 no-default-hover-elevate no-default-active-elevate">Active</Badge>;
  }
  if (status === "deprecated") {
    return <Badge variant="secondary" className="bg-[#F59E0B]/10 text-[#F59E0B] border-0 no-default-hover-elevate no-default-active-elevate">Deprecated</Badge>;
  }
  return <Badge variant="secondary" className="bg-[#6B7280]/10 text-[#6B7280] border-0 no-default-hover-elevate no-default-active-elevate">Inactive</Badge>;
}

export default function PaymentMethodsList() {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [scope, setScope] = useState("all");
  const [quickView, setQuickView] = useState("all");
  const [sortField, setSortField] = useState<SortField>("code");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [addOpen, setAddOpen] = useState(false);
  const [addMode, setAddMode] = useState<"catalog" | "custom">("catalog");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const filteredMethods = useMemo(() => {
    let methods = [...paymentMethodsData];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      methods = methods.filter(
        m => m.code.toLowerCase().includes(term) || m.name.toLowerCase().includes(term) || m.description.toLowerCase().includes(term)
      );
    }

    if (scope !== "all") {
      methods = methods.filter(m => m.companyCodes.includes(scope));
    }

    if (quickView === "erp") {
      methods = methods.filter(m => m.source === "erp");
    } else if (quickView === "catalog") {
      methods = methods.filter(m => m.source === "alevate_catalog");
    } else if (quickView === "custom") {
      methods = methods.filter(m => m.source === "user_defined");
    } else if (quickView === "active") {
      methods = methods.filter(m => m.status === "active");
    }

    methods.sort((a, b) => {
      let cmp = 0;
      if (sortField === "code") cmp = a.code.localeCompare(b.code);
      else if (sortField === "name") cmp = a.name.localeCompare(b.name);
      else if (sortField === "source") cmp = a.source.localeCompare(b.source);
      else if (sortField === "region") cmp = a.region.localeCompare(b.region);
      else if (sortField === "processingDays") cmp = a.processingDays - b.processingDays;
      else if (sortField === "usageYTD") cmp = a.usageYTD - b.usageYTD;
      return sortDir === "asc" ? cmp : -cmp;
    });

    return methods;
  }, [searchTerm, scope, quickView, sortField, sortDir]);

  const totalMethods = paymentMethodsData.length;
  const erpSynced = paymentMethodsData.filter(m => m.source === "erp").length;
  const activeMethods = paymentMethodsData.filter(m => m.status === "active").length;
  const avgProcessTime = paymentMethodsData.filter(m => m.status === "active").length > 0
    ? (paymentMethodsData.filter(m => m.status === "active").reduce((sum, m) => sum + m.processingDays, 0) / activeMethods).toFixed(1)
    : "0";

  const kpis = [
    { label: "Total Methods", value: formatNumber(totalMethods), icon: CreditCard, color: "text-foreground", filter: "all" },
    { label: "ERP-Synced", value: formatNumber(erpSynced), icon: RefreshCw, color: "text-foreground", filter: "erp" },
    { label: "Active", value: formatNumber(activeMethods), icon: CheckCircle2, color: "text-[#16A34A]", filter: "active" },
    { label: "Avg Process Time", value: `${avgProcessTime}d`, icon: Clock, color: "text-foreground", filter: null },
  ];

  return (
    <div className="space-y-6" data-testid="page-payment-methods-list">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors flex items-center gap-1" data-testid="link-breadcrumb-master-data">
          <ChevronLeft className="h-3.5 w-3.5" />
          Master Data
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">Payment Methods</span>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-muted">
            <CreditCard className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">Payment Methods</h1>
            <p className="text-muted-foreground text-sm">Available payment methods for vendor payments</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-[#16A34A]" />
            Last synced: Today, 07:30 AM
          </span>
          <Button variant="outline" data-testid="button-sync-erp">
            <RefreshCw className="h-4 w-4 mr-1.5" />
            Sync from ERP
          </Button>
          <Button variant="outline" data-testid="button-export">
            <Download className="h-4 w-4 mr-1.5" />
            Export
          </Button>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-method">
                <Plus className="h-4 w-4 mr-1.5" />
                Add Payment Method
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Add Payment Method</DialogTitle>
                <DialogDescription>Add a new payment method from the catalog or create a custom one.</DialogDescription>
              </DialogHeader>
              <div className="flex gap-2 mb-4">
                <Button
                  variant={addMode === "catalog" ? "default" : "outline"}
                  className="flex-1"
                  onClick={() => setAddMode("catalog")}
                  data-testid="button-mode-catalog"
                >
                  Catalog Template
                </Button>
                <Button
                  variant={addMode === "custom" ? "default" : "outline"}
                  className="flex-1"
                  onClick={() => setAddMode("custom")}
                  data-testid="button-mode-custom"
                >
                  Custom
                </Button>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="pm-code">Method Code</Label>
                  <Input id="pm-code" placeholder="e.g. SWIFT_INT" data-testid="input-method-code" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pm-name">Method Name</Label>
                  <Input id="pm-name" placeholder="e.g. International SWIFT Transfer" data-testid="input-method-name" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pm-region">Region</Label>
                  <Select>
                    <SelectTrigger data-testid="select-method-region">
                      <SelectValue placeholder="Select region" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="US">US</SelectItem>
                      <SelectItem value="EU">EU</SelectItem>
                      <SelectItem value="UK">UK</SelectItem>
                      <SelectItem value="Global">Global</SelectItem>
                      <SelectItem value="India">India</SelectItem>
                      <SelectItem value="Canada">Canada</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pm-days">Processing Days</Label>
                    <Input id="pm-days" type="number" placeholder="0" data-testid="input-processing-days" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pm-fee">Fee ($)</Label>
                    <Input id="pm-fee" type="number" placeholder="0.00" step="0.01" data-testid="input-fee" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pm-desc">Description</Label>
                  <Textarea id="pm-desc" placeholder="Brief description of this payment method..." data-testid="input-description" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAddOpen(false)} data-testid="button-cancel-add">Cancel</Button>
                <Button onClick={() => setAddOpen(false)} data-testid="button-save-method">
                  {addMode === "catalog" ? "Add from Catalog" : "Create Custom"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card
            key={kpi.label}
            className={`p-4 ${kpi.filter ? "cursor-pointer" : ""}`}
            onClick={() => kpi.filter && setQuickView(kpi.filter)}
            data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <div className="flex items-center gap-2 mb-1">
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
            </div>
            <p className={`text-xl font-bold ${kpi.color}`}>{kpi.value}</p>
          </Card>
        ))}
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by code, name, or description..."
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
            <SelectItem value="all">All Methods</SelectItem>
            <SelectItem value="erp">ERP-Synced</SelectItem>
            <SelectItem value="catalog">Catalog</SelectItem>
            <SelectItem value="custom">Custom</SelectItem>
            <SelectItem value="active">Active Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("code")} data-testid="th-code">
                <span className="flex items-center gap-1">Method Code <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("name")} data-testid="th-name">
                <span className="flex items-center gap-1">Name <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("source")} data-testid="th-source">
                <span className="flex items-center gap-1">Source <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("region")} data-testid="th-region">
                <span className="flex items-center gap-1">Region <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("processingDays")} data-testid="th-processing-time">
                <span className="flex items-center gap-1">Processing Time <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("usageYTD")} data-testid="th-usage">
                <span className="flex items-center gap-1">Usage YTD <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredMethods.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No payment methods found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredMethods.map((method) => (
                <TableRow
                  key={method.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/master-data/payment-methods/${method.id}`)}
                  data-testid={`row-method-${method.id}`}
                >
                  <TableCell>
                    <span className="font-mono font-semibold text-sm" data-testid={`text-method-code-${method.id}`}>{method.code}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{method.name}</span>
                  </TableCell>
                  <TableCell>
                    <SourceBadge source={method.source} />
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{method.region}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{method.processingDays === 0 ? "Same day" : `${method.processingDays} day${method.processingDays > 1 ? "s" : ""}`}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{formatNumber(method.usageYTD)}</span>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button size="icon" variant="ghost" data-testid={`button-actions-${method.id}`}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/master-data/payment-methods/${method.id}`); }}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                          <Copy className="h-4 w-4 mr-2" />
                          Copy Method Code
                        </DropdownMenuItem>
                        {method.source === "erp" && (
                          <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                            <ExternalLink className="h-4 w-4 mr-2" />
                            View in ERP
                          </DropdownMenuItem>
                        )}
                        {method.source === "user_defined" && (
                          <>
                            <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={(e) => e.stopPropagation()} className="text-[#E53935]">
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </>
                        )}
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
        <span data-testid="text-results-count">Showing {filteredMethods.length} of {totalMethods} payment methods</span>
      </div>
    </div>
  );
}
