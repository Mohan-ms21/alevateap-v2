import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Globe,
  ChevronLeft,
  Plus,
  MoreHorizontal,
  ArrowUpDown,
  Coins,
  AlertTriangle,
  CheckCircle2,
  Eye,
  Copy,
  ExternalLink,
  TrendingUp,
  Clock,
  Trash2,
  Edit,
} from "lucide-react";
import { currenciesData, companyCodeScopes, formatNumber, formatCurrencyValue } from "@/data/masterDataMockData";
import type { DataSource } from "@/data/masterDataMockData";

type SortField = "code" | "name" | "source" | "exchangeRate" | "rateType" | "lastUpdated";
type SortDir = "asc" | "desc";
type QuickView = "all" | "erp" | "active" | "stale" | "custom" | "catalog";

function SourceBadge({ source }: { source: DataSource }) {
  if (source === "erp") {
    return <Badge variant="secondary" className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-0 no-default-hover-elevate no-default-active-elevate">ERP</Badge>;
  }
  if (source === "alevate_catalog") {
    return <Badge variant="secondary" className="bg-[#6B7280]/10 text-[#6B7280] border-0 no-default-hover-elevate no-default-active-elevate">Catalog</Badge>;
  }
  return <Badge variant="secondary" className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-0 no-default-hover-elevate no-default-active-elevate">Custom</Badge>;
}

function RateStatusBadge({ status }: { status: string }) {
  if (status === "active") {
    return <Badge variant="secondary" className="bg-[#16A34A]/10 text-[#16A34A] border-0 no-default-hover-elevate no-default-active-elevate">Active</Badge>;
  }
  if (status === "stale") {
    return <Badge variant="secondary" className="bg-[#F59E0B]/10 text-[#F59E0B] border-0 no-default-hover-elevate no-default-active-elevate">Stale</Badge>;
  }
  return <Badge variant="secondary" className="bg-[#6B7280]/10 text-[#6B7280] border-0 no-default-hover-elevate no-default-active-elevate">Inactive</Badge>;
}

export default function CurrenciesList() {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [scope, setScope] = useState("all");
  const [quickView, setQuickView] = useState<QuickView>("all");
  const [sortField, setSortField] = useState<SortField>("code");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newCurrency, setNewCurrency] = useState({ code: "", name: "", rate: "", rateType: "User-Defined", description: "" });

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const filteredCurrencies = useMemo(() => {
    let currencies = [...currenciesData];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      currencies = currencies.filter(
        c => c.code.toLowerCase().includes(term) || c.name.toLowerCase().includes(term)
      );
    }

    if (scope !== "all") {
      currencies = currencies.filter(c => c.entityAssignments.some(e => e.code === scope));
    }

    if (quickView === "erp") {
      currencies = currencies.filter(c => c.source === "erp");
    } else if (quickView === "active") {
      currencies = currencies.filter(c => c.status === "active");
    } else if (quickView === "stale") {
      currencies = currencies.filter(c => c.status === "stale");
    } else if (quickView === "custom") {
      currencies = currencies.filter(c => c.source === "user_defined");
    } else if (quickView === "catalog") {
      currencies = currencies.filter(c => c.source === "alevate_catalog");
    }

    currencies.sort((a, b) => {
      let cmp = 0;
      if (sortField === "code") cmp = a.code.localeCompare(b.code);
      else if (sortField === "name") cmp = a.name.localeCompare(b.name);
      else if (sortField === "source") cmp = a.source.localeCompare(b.source);
      else if (sortField === "exchangeRate") cmp = a.exchangeRate - b.exchangeRate;
      else if (sortField === "rateType") cmp = a.rateType.localeCompare(b.rateType);
      else if (sortField === "lastUpdated") cmp = a.lastUpdatedMinutesAgo - b.lastUpdatedMinutesAgo;
      return sortDir === "asc" ? cmp : -cmp;
    });

    return currencies;
  }, [searchTerm, scope, quickView, sortField, sortDir]);

  const totalCurrencies = currenciesData.length;
  const erpSynced = currenciesData.filter(c => c.source === "erp").length;
  const activeRates = currenciesData.filter(c => c.status === "active").length;
  const staleRates = currenciesData.filter(c => c.status === "stale").length;

  const kpis = [
    { label: "Total Currencies", value: formatNumber(totalCurrencies), icon: Coins, color: "text-foreground", filter: "all" as QuickView },
    { label: "ERP-Synced", value: formatNumber(erpSynced), icon: RefreshCw, color: "text-foreground", filter: "erp" as QuickView },
    { label: "Active Rates", value: formatNumber(activeRates), icon: CheckCircle2, color: "text-[#16A34A]", filter: "active" as QuickView },
    { label: "Stale Rates", value: formatNumber(staleRates), icon: AlertTriangle, color: staleRates > 0 ? "text-[#F59E0B]" : "text-[#16A34A]", filter: "stale" as QuickView },
  ];

  const handleAddCurrency = () => {
    setAddDialogOpen(false);
    setNewCurrency({ code: "", name: "", rate: "", rateType: "User-Defined", description: "" });
  };

  return (
    <div className="space-y-6" data-testid="page-currencies-list">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors flex items-center gap-1" data-testid="link-breadcrumb-master-data">
          <ChevronLeft className="h-3.5 w-3.5" />
          Master Data
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">Currencies</span>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-muted">
            <Coins className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">Currencies</h1>
            <p className="text-muted-foreground text-sm">Currency codes and exchange rate configurations</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-[#16A34A]" />
            Last synced: Today, 08:00 AM
          </span>
          <Button variant="outline" data-testid="button-sync-erp">
            <RefreshCw className="h-4 w-4 mr-1.5" />
            Sync from ERP
          </Button>
          <Button variant="outline" data-testid="button-export">
            <Download className="h-4 w-4 mr-1.5" />
            Export
          </Button>
          <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-custom-currency">
                <Plus className="h-4 w-4 mr-1.5" />
                Add Custom Currency
              </Button>
            </DialogTrigger>
            <DialogContent data-testid="dialog-add-currency">
              <DialogHeader>
                <DialogTitle>Add Custom Currency</DialogTitle>
                <DialogDescription>Define a custom currency with its exchange rate configuration.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="currency-code">Currency Code</Label>
                    <Input
                      id="currency-code"
                      placeholder="e.g., XYZ"
                      value={newCurrency.code}
                      onChange={(e) => setNewCurrency({ ...newCurrency, code: e.target.value.toUpperCase() })}
                      maxLength={6}
                      data-testid="input-currency-code"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currency-name">Currency Name</Label>
                    <Input
                      id="currency-name"
                      placeholder="e.g., Custom Token"
                      value={newCurrency.name}
                      onChange={(e) => setNewCurrency({ ...newCurrency, name: e.target.value })}
                      data-testid="input-currency-name"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="exchange-rate">Exchange Rate (to USD)</Label>
                    <Input
                      id="exchange-rate"
                      type="number"
                      step="0.0001"
                      placeholder="e.g., 1.2345"
                      value={newCurrency.rate}
                      onChange={(e) => setNewCurrency({ ...newCurrency, rate: e.target.value })}
                      data-testid="input-exchange-rate"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rate-type">Rate Type</Label>
                    <Select value={newCurrency.rateType} onValueChange={(v) => setNewCurrency({ ...newCurrency, rateType: v })}>
                      <SelectTrigger data-testid="select-rate-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="User-Defined">User-Defined</SelectItem>
                        <SelectItem value="Market Standard">Market Standard</SelectItem>
                        <SelectItem value="Company Code Default">Company Code Default</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency-description">Description</Label>
                  <Input
                    id="currency-description"
                    placeholder="Optional description..."
                    value={newCurrency.description}
                    onChange={(e) => setNewCurrency({ ...newCurrency, description: e.target.value })}
                    data-testid="input-currency-description"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAddDialogOpen(false)} data-testid="button-cancel-add">Cancel</Button>
                <Button onClick={handleAddCurrency} disabled={!newCurrency.code || !newCurrency.name || !newCurrency.rate} data-testid="button-confirm-add">
                  Add Currency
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
            className={`p-4 cursor-pointer ${quickView === kpi.filter ? "ring-2 ring-[#FA1468]" : ""}`}
            onClick={() => setQuickView(quickView === kpi.filter ? "all" : kpi.filter)}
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
            placeholder="Search by currency code or name..."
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
        <Select value={quickView} onValueChange={(v) => setQuickView(v as QuickView)}>
          <SelectTrigger className="w-[180px]" data-testid="select-quick-view">
            <SelectValue placeholder="Quick View" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Currencies</SelectItem>
            <SelectItem value="erp">ERP-Synced</SelectItem>
            <SelectItem value="active">Active Rates</SelectItem>
            <SelectItem value="stale">Stale Rates</SelectItem>
            <SelectItem value="custom">Custom Only</SelectItem>
            <SelectItem value="catalog">Catalog Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("code")} data-testid="th-currency-code">
                <span className="flex items-center gap-1">Currency Code <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("name")} data-testid="th-description">
                <span className="flex items-center gap-1">Description <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("source")} data-testid="th-source">
                <span className="flex items-center gap-1">Source <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none text-right" onClick={() => handleSort("exchangeRate")} data-testid="th-exchange-rate">
                <span className="flex items-center justify-end gap-1">Exchange Rate <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("rateType")} data-testid="th-rate-type">
                <span className="flex items-center gap-1">Rate Type <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => handleSort("lastUpdated")} data-testid="th-last-updated">
                <span className="flex items-center gap-1">Last Updated <ArrowUpDown className="h-3 w-3" /></span>
              </TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCurrencies.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No currencies found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredCurrencies.map((currency) => (
                <TableRow
                  key={currency.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/master-data/currencies/${currency.id}`)}
                  data-testid={`row-currency-${currency.id}`}
                >
                  <TableCell>
                    <span className="font-mono font-semibold text-sm" data-testid={`text-currency-code-${currency.id}`}>{currency.code}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{currency.name}</span>
                  </TableCell>
                  <TableCell>
                    <SourceBadge source={currency.source} />
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="font-mono text-sm">{currency.exchangeRate.toFixed(4)}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{currency.rateType}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">{currency.lastUpdated}</span>
                      <RateStatusBadge status={currency.status} />
                    </div>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button size="icon" variant="ghost" data-testid={`button-actions-${currency.id}`}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/master-data/currencies/${currency.id}`); }}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                          <Copy className="h-4 w-4 mr-2" />
                          Copy Currency Code
                        </DropdownMenuItem>
                        {currency.source === "erp" && (
                          <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                            <ExternalLink className="h-4 w-4 mr-2" />
                            View in ERP
                          </DropdownMenuItem>
                        )}
                        {currency.source === "user_defined" && (
                          <>
                            <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit Currency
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
        <span data-testid="text-results-count">Showing {filteredCurrencies.length} of {totalCurrencies} currencies</span>
      </div>
    </div>
  );
}
