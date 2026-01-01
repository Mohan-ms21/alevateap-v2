import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import { Search, Download, Upload, RefreshCw, Filter, Globe, RotateCcw } from "lucide-react";

const entityOptions = [
  { value: "global", label: "Global Default" },
  { value: "US01", label: "US01 - USA" },
  { value: "UK01", label: "UK01 - UK" },
  { value: "DE01", label: "DE01 - Germany" },
  { value: "CA01", label: "CA01 - Canada" },
];

interface OrderNumber {
  id: string;
  orderNumber: string;
  description: string;
  orderType: string;
  responsiblePerson: string;
  entityCode: string;
  status: "open" | "closed";
}

const orderNumbersData: OrderNumber[] = [
  { id: "1", orderNumber: "ORD-2024-001", description: "IT Infrastructure Upgrade", orderType: "Internal Order", responsiblePerson: "John Smith", entityCode: "global", status: "open" },
  { id: "2", orderNumber: "ORD-2024-002", description: "Marketing Campaign Q4", orderType: "Internal Order", responsiblePerson: "Sarah Johnson", entityCode: "US01", status: "open" },
  { id: "3", orderNumber: "ORD-2024-003", description: "Office Renovation Project", orderType: "Capital Order", responsiblePerson: "Mike Chen", entityCode: "US01", status: "open" },
  { id: "4", orderNumber: "ORD-2024-004", description: "Employee Training Program", orderType: "Internal Order", responsiblePerson: "Emma Wilson", entityCode: "UK01", status: "open" },
  { id: "5", orderNumber: "ORD-2023-050", description: "2023 Year-End Close", orderType: "Internal Order", responsiblePerson: "David Lee", entityCode: "DE01", status: "closed" },
  { id: "6", orderNumber: "ORD-2023-049", description: "Legacy System Migration", orderType: "Capital Order", responsiblePerson: "Lisa Park", entityCode: "CA01", status: "closed" },
];

export default function OrderNumbers() {
  const [searchTerm, setSearchTerm] = useState("");
  const [entityScope, setEntityScope] = useState("global");

  const filteredOrders = orderNumbersData.filter((o) => {
    const matchesSearch = o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) || o.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEntity = o.entityCode === entityScope;
    return matchesSearch && matchesEntity;
  });

  return (
    <div className="space-y-6" data-testid="page-order-numbers">
      <SettingsBreadcrumb items={[
        { label: "Master Data", href: "/settings/master-data" },
        { label: "Order Numbers" }
      ]} />

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Order Numbers</h1>
          <p className="text-muted-foreground text-sm mt-1">Internal order numbers for project tracking</p>
        </div>
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-muted-foreground" />
          <Select value={entityScope} onValueChange={setEntityScope}>
            <SelectTrigger className="w-[180px]" data-testid="select-entity-scope">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {entityOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="ghost" size="icon" onClick={() => setEntityScope("global")} data-testid="button-reset-entity">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" data-testid="button-sync-orders"><RefreshCw className="h-4 w-4 mr-2" />Sync from ERP</Button>
        <Button variant="outline" size="sm" data-testid="button-export-orders"><Download className="h-4 w-4 mr-2" />Export</Button>
        <Button variant="outline" size="sm" data-testid="button-import-orders"><Upload className="h-4 w-4 mr-2" />Import</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Total Orders</p>
          <p className="text-2xl font-bold mt-1">{orderNumbersData.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Open Orders</p>
          <p className="text-2xl font-bold mt-1">{orderNumbersData.filter(o => o.status === "open").length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted-foreground">Closed Orders</p>
          <p className="text-2xl font-bold mt-1">{orderNumbersData.filter(o => o.status === "closed").length}</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Order Numbers</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search orders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-orders"
                />
              </div>
              <Button variant="outline" size="icon" data-testid="button-filter-orders"><Filter className="h-4 w-4" /></Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order Number</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Order Type</TableHead>
                <TableHead>Responsible Person</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => (
                <TableRow key={order.id} data-testid={`row-order-${order.id}`}>
                  <TableCell className="font-mono font-medium">{order.orderNumber}</TableCell>
                  <TableCell>{order.description}</TableCell>
                  <TableCell><Badge variant="outline">{order.orderType}</Badge></TableCell>
                  <TableCell>{order.responsiblePerson}</TableCell>
                  <TableCell>
                    <Badge variant={order.status === "open" ? "secondary" : "outline"}>
                      {order.status}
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
