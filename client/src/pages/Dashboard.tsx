import MetricCard from "@/components/MetricCard";
import AIInsightCard from "@/components/AIInsightCard";
import DiscountCallout from "@/components/DiscountCallout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, CheckCircle2, AlertCircle, DollarSign, TrendingUp, Clock, Eye } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useLocation } from "wouter";

export default function Dashboard() {
  const [, navigate] = useLocation();

  const chartData = [
    { month: 'Jan', invoices: 145, exceptions: 12 },
    { month: 'Feb', invoices: 167, exceptions: 8 },
    { month: 'Mar', invoices: 189, exceptions: 15 },
    { month: 'Apr', invoices: 201, exceptions: 6 },
    { month: 'May', invoices: 234, exceptions: 9 },
    { month: 'Jun', invoices: 256, exceptions: 5 },
  ];

  const processingTimeData = [
    { day: 'Mon', hours: 2.4 },
    { day: 'Tue', hours: 1.8 },
    { day: 'Wed', hours: 2.1 },
    { day: 'Thu', hours: 1.5 },
    { day: 'Fri', hours: 1.9 },
  ];

  const recentInvoices = [
    {
      id: "1",
      invoiceNumber: "INV-2024-0891",
      vendor: "Office Supplies Co.",
      date: "Mar 15, 2024",
      amount: "$4,850.00",
      status: "matched",
      aiConfidence: 98,
    },
    {
      id: "2",
      invoiceNumber: "INV-2024-0892",
      vendor: "Tech Solutions Inc.",
      date: "Mar 16, 2024",
      amount: "$12,400.00",
      status: "exception",
      aiConfidence: 65,
      exceptionType: "Price Variance",
    },
    {
      id: "3",
      invoiceNumber: "INV-2024-0893",
      vendor: "Consulting Partners LLC",
      date: "Mar 17, 2024",
      amount: "$8,200.00",
      status: "pending",
      aiConfidence: 92,
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "matched":
        return <Badge variant="default">Matched</Badge>;
      case "exception":
        return <Badge variant="destructive">Exception</Badge>;
      case "pending":
        return <Badge variant="outline">Pending</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6" data-testid="page-dashboard">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground mt-0.5 text-sm">Overview of your accounts payable operations</p>
      </div>

      <DiscountCallout />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          title="Total Invoices" 
          value="1,247" 
          change={12.5} 
          changeLabel="from last month"
          trend="up"
          icon={<FileText className="h-4 w-4" />}
        />
        <MetricCard 
          title="Auto-Matched" 
          value="89%" 
          change={5.2} 
          changeLabel="improvement"
          trend="up"
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
        <MetricCard 
          title="Exceptions" 
          value="47" 
          change={-8.1} 
          changeLabel="vs last week"
          trend="up"
          icon={<AlertCircle className="h-4 w-4" />}
        />
        <MetricCard 
          title="Processed Value" 
          value="$2.4M" 
          change={18.7} 
          changeLabel="this month"
          trend="up"
          icon={<DollarSign className="h-4 w-4" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4" />
              Invoice Volume Trend
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Bar dataKey="invoices" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="exceptions" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="h-4 w-4" />
              Average Processing Time
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={processingTimeData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="day" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Line type="monotone" dataKey="hours" stroke="hsl(var(--chart-2))" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="insights" className="space-y-4">
        <TabsList>
          <TabsTrigger value="insights" data-testid="tab-insights">AI Insights</TabsTrigger>
          <TabsTrigger value="recent" data-testid="tab-recent">Recent Invoices</TabsTrigger>
        </TabsList>

        <TabsContent value="insights" className="space-y-3">
          <AIInsightCard 
            title="Supplier Consolidation Opportunity"
            description="Analysis shows you're using 3 different office supply suppliers. Consolidating to a single supplier could save $12,000 annually through volume discounts."
            recommendation="Based on historical spend patterns, Supplier A offers the best pricing for your typical order quantities. They match 94% of your current product needs and provide 15% bulk discounts."
            confidence={92}
            category="optimization"
            impact="$12,000 annual savings"
            onAccept={() => console.log('Accepted')}
            onReject={() => console.log('Rejected')}
          />
          <AIInsightCard 
            title="Potential Duplicate Invoice Detected"
            description="Invoice #INV-2024-0891 appears to be a duplicate of #INV-2024-0856 from the same supplier with identical amounts."
            recommendation="Both invoices have matching supplier, amount ($4,850), and service date (March 15, 2024). The invoice numbers differ only by a single digit, suggesting a re-submission error."
            confidence={98}
            category="fraud"
            impact="Prevented duplicate payment of $4,850"
            onAccept={() => console.log('Accepted')}
            onReject={() => console.log('Rejected')}
          />
        </TabsContent>

        <TabsContent value="recent">
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-medium">Invoice #</TableHead>
                  <TableHead className="font-medium">Supplier</TableHead>
                  <TableHead className="font-medium">Date</TableHead>
                  <TableHead className="font-medium text-right">Amount</TableHead>
                  <TableHead className="font-medium">Status</TableHead>
                  <TableHead className="font-medium text-right">AI Confidence</TableHead>
                  <TableHead className="font-medium text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentInvoices.map((invoice) => (
                  <TableRow key={invoice.id} className="hover-elevate" data-testid={`row-invoice-${invoice.id}`}>
                    <TableCell className="font-mono font-medium">{invoice.invoiceNumber}</TableCell>
                    <TableCell>{invoice.vendor}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{invoice.date}</TableCell>
                    <TableCell className="text-right font-mono">{invoice.amount}</TableCell>
                    <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                    <TableCell className="text-right">
                      <span className={`font-medium ${invoice.aiConfidence >= 90 ? 'text-emerald-600' : invoice.aiConfidence >= 70 ? 'text-amber-600' : 'text-destructive'}`}>
                        {invoice.aiConfidence}%
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => navigate(`/invoices/${invoice.id}`)}
                        data-testid={`button-view-${invoice.id}`}
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
