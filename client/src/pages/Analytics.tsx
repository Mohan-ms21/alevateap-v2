import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TrendingUp, DollarSign, Clock, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Analytics() {
  const spendByCategory = [
    { category: "IT Services", amount: "$245,000", percentage: "37%" },
    { category: "Consulting", amount: "$156,000", percentage: "24%" },
    { category: "Marketing", amount: "$98,000", percentage: "15%" },
    { category: "Office Supplies", amount: "$89,000", percentage: "14%" },
    { category: "Facilities", amount: "$67,000", percentage: "10%" },
  ];

  const processingEfficiency = [
    { month: "January", automated: "85%", manual: "15%" },
    { month: "February", automated: "87%", manual: "13%" },
    { month: "March", automated: "92%", manual: "8%" },
    { month: "April", automated: "89%", manual: "11%" },
    { month: "May", automated: "94%", manual: "6%" },
  ];

  const vendorPerformance = [
    { vendor: "Office Supplies Co.", onTime: "95%", late: "5%", rating: "Excellent" },
    { vendor: "Cloud Services Ltd.", onTime: "92%", late: "8%", rating: "Excellent" },
    { vendor: "Tech Solutions Inc.", onTime: "88%", late: "12%", rating: "Good" },
    { vendor: "Marketing Agency Pro.", onTime: "85%", late: "15%", rating: "Good" },
    { vendor: "Consulting Partners", onTime: "78%", late: "22%", rating: "Fair" },
  ];

  return (
    <div className="space-y-3" data-testid="page-analytics">
      <div>
        <h1 className="text-2xl font-semibold">Analytics</h1>
        <p className="text-muted-foreground mt-0.5 text-sm">Insights and performance metrics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <p className="text-xs font-medium text-muted-foreground">Total Spend (YTD)</p>
          </div>
          <p className="text-2xl font-bold mt-1" data-testid="metric-total-spend">$655K</p>
          <p className="text-xs text-green-600 mt-1" data-testid="metric-total-spend-change">+12% vs last year</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
            <p className="text-xs font-medium text-muted-foreground">Automation Rate</p>
          </div>
          <p className="text-2xl font-bold mt-1" data-testid="metric-automation-rate">92%</p>
          <p className="text-xs text-green-600 mt-1" data-testid="metric-automation-change">+7% this month</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <p className="text-xs font-medium text-muted-foreground">Avg Processing Time</p>
          </div>
          <p className="text-2xl font-bold mt-1" data-testid="metric-processing-time">1.8 days</p>
          <p className="text-xs text-green-600 mt-1" data-testid="metric-processing-change">-0.4 days</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <p className="text-xs font-medium text-muted-foreground">Active Suppliers</p>
          </div>
          <p className="text-2xl font-bold mt-1" data-testid="metric-active-vendors">127</p>
          <p className="text-xs text-muted-foreground mt-1">across all categories</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Spend by Category</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-medium">Category</TableHead>
                    <TableHead className="font-medium text-right">Amount</TableHead>
                    <TableHead className="font-medium text-right">Percentage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {spendByCategory.map((item) => (
                    <TableRow key={item.category} data-testid={`row-category-${item.category.toLowerCase().replace(/\s+/g, '-')}`}>
                      <TableCell className="font-medium">{item.category}</TableCell>
                      <TableCell className="text-right font-mono" data-testid={`amount-${item.category.toLowerCase().replace(/\s+/g, '-')}`}>{item.amount}</TableCell>
                      <TableCell className="text-right" data-testid={`percentage-${item.category.toLowerCase().replace(/\s+/g, '-')}`}>{item.percentage}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Processing Efficiency Trend</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-medium">Month</TableHead>
                    <TableHead className="font-medium text-right">Automated</TableHead>
                    <TableHead className="font-medium text-right">Manual</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {processingEfficiency.map((item) => (
                    <TableRow key={item.month} data-testid={`row-efficiency-${item.month.toLowerCase()}`}>
                      <TableCell className="font-medium">{item.month}</TableCell>
                      <TableCell className="text-right text-green-600" data-testid={`automated-${item.month.toLowerCase()}`}>{item.automated}</TableCell>
                      <TableCell className="text-right text-muted-foreground" data-testid={`manual-${item.month.toLowerCase()}`}>{item.manual}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Supplier On-Time Performance</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-medium">Supplier</TableHead>
                    <TableHead className="font-medium text-right">On Time</TableHead>
                    <TableHead className="font-medium text-right">Late</TableHead>
                    <TableHead className="font-medium">Rating</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vendorPerformance.map((vendor) => (
                    <TableRow key={vendor.vendor} className="hover-elevate" data-testid={`row-vendor-${vendor.vendor.toLowerCase().replace(/\s+/g, '-')}`}>
                      <TableCell className="font-medium">{vendor.vendor}</TableCell>
                      <TableCell className="text-right text-green-600" data-testid={`ontime-${vendor.vendor.toLowerCase().replace(/\s+/g, '-')}`}>{vendor.onTime}</TableCell>
                      <TableCell className="text-right text-muted-foreground" data-testid={`late-${vendor.vendor.toLowerCase().replace(/\s+/g, '-')}`}>{vendor.late}</TableCell>
                      <TableCell>
                        <Badge variant={
                          vendor.rating === "Excellent" ? "default" : 
                          vendor.rating === "Good" ? "outline" : 
                          "secondary"
                        } data-testid={`rating-${vendor.vendor.toLowerCase().replace(/\s+/g, '-')}`}>
                          {vendor.rating}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
