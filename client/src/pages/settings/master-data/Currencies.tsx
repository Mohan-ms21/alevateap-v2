import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import { Search, Download, Upload, RefreshCw, Filter } from "lucide-react";

interface Currency {
  id: string;
  code: string;
  name: string;
  symbol: string;
  exchangeRate: number;
  baseCurrency: boolean;
  decimalPlaces: number;
  status: "active" | "inactive";
}

const currenciesData: Currency[] = [
  { id: "1", code: "EUR", name: "Euro", symbol: "€", exchangeRate: 1.0, baseCurrency: true, decimalPlaces: 2, status: "active" },
  { id: "2", code: "USD", name: "US Dollar", symbol: "$", exchangeRate: 1.0856, baseCurrency: false, decimalPlaces: 2, status: "active" },
  { id: "3", code: "GBP", name: "British Pound", symbol: "£", exchangeRate: 0.8573, baseCurrency: false, decimalPlaces: 2, status: "active" },
  { id: "4", code: "CHF", name: "Swiss Franc", symbol: "CHF", exchangeRate: 0.9412, baseCurrency: false, decimalPlaces: 2, status: "active" },
  { id: "5", code: "JPY", name: "Japanese Yen", symbol: "¥", exchangeRate: 162.45, baseCurrency: false, decimalPlaces: 0, status: "active" },
  { id: "6", code: "CAD", name: "Canadian Dollar", symbol: "C$", exchangeRate: 1.4823, baseCurrency: false, decimalPlaces: 2, status: "active" },
  { id: "7", code: "AUD", name: "Australian Dollar", symbol: "A$", exchangeRate: 1.6534, baseCurrency: false, decimalPlaces: 2, status: "active" },
  { id: "8", code: "CNY", name: "Chinese Yuan", symbol: "¥", exchangeRate: 7.8234, baseCurrency: false, decimalPlaces: 2, status: "active" },
  { id: "9", code: "INR", name: "Indian Rupee", symbol: "₹", exchangeRate: 90.45, baseCurrency: false, decimalPlaces: 2, status: "active" },
  { id: "10", code: "BRL", name: "Brazilian Real", symbol: "R$", exchangeRate: 5.3421, baseCurrency: false, decimalPlaces: 2, status: "inactive" },
];

export default function Currencies() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCurrencies = currenciesData.filter(
    (c) => c.code.toLowerCase().includes(searchTerm.toLowerCase()) || 
           c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6" data-testid="page-currencies">
      <SettingsBreadcrumb items={[
        { label: "Master Data", href: "/settings/master-data" },
        { label: "Currencies" }
      ]} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Currencies</h1>
          <p className="text-muted-foreground text-sm mt-1">Currency codes and exchange rate configurations</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" data-testid="button-sync-currencies"><RefreshCw className="h-4 w-4 mr-2" />Sync Rates</Button>
          <Button variant="outline" size="sm" data-testid="button-export-currencies"><Download className="h-4 w-4 mr-2" />Export</Button>
          <Button variant="outline" size="sm" data-testid="button-import-currencies"><Upload className="h-4 w-4 mr-2" />Import</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Total Currencies</p>
          <p className="text-2xl font-bold mt-1">{currenciesData.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Active</p>
          <p className="text-2xl font-bold mt-1">{currenciesData.filter(c => c.status === "active").length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Base Currency</p>
          <p className="text-2xl font-bold mt-1">{currenciesData.find(c => c.baseCurrency)?.code || "-"}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Last Rate Update</p>
          <p className="text-2xl font-bold mt-1">1 hour ago</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Currencies</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search currencies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-currencies"
                />
              </div>
              <Button variant="outline" size="icon" data-testid="button-filter-currencies"><Filter className="h-4 w-4" /></Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Symbol</TableHead>
                <TableHead>Exchange Rate</TableHead>
                <TableHead>Decimals</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCurrencies.map((currency) => (
                <TableRow key={currency.id} data-testid={`row-currency-${currency.id}`}>
                  <TableCell className="font-mono font-medium">
                    {currency.code}
                    {currency.baseCurrency && (
                      <Badge variant="outline" className="ml-2">Base</Badge>
                    )}
                  </TableCell>
                  <TableCell>{currency.name}</TableCell>
                  <TableCell>{currency.symbol}</TableCell>
                  <TableCell>{currency.exchangeRate.toFixed(4)}</TableCell>
                  <TableCell>{currency.decimalPlaces}</TableCell>
                  <TableCell>
                    <Badge variant={currency.status === "active" ? "secondary" : "destructive"}>
                      {currency.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
