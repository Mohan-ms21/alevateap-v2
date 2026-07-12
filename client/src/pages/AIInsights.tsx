import AIInsightCard from "@/components/AIInsightCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AIInsights() {
  return (
    <div className="space-y-5" data-testid="page-ai-insights">
      <div>
        <h1 className="text-2xl font-semibold">AI Insights & Recommendations</h1>
        <p className="text-muted-foreground mt-0.5 text-sm">AI-powered analysis and actionable recommendations</p>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all">All Insights</TabsTrigger>
          <TabsTrigger value="optimization" data-testid="tab-optimization">Optimization</TabsTrigger>
          <TabsTrigger value="fraud" data-testid="tab-fraud">Fraud Detection</TabsTrigger>
          <TabsTrigger value="predictions" data-testid="tab-predictions">Predictions</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-3">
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
          <AIInsightCard 
            title="Payment Cycle Optimization"
            description="By shifting 40% of payments to take advantage of early payment discounts, you could save approximately $8,400 annually."
            recommendation="Analysis of supplier payment terms shows that 12 suppliers offer 2% discount for payment within 10 days. Current average payment time is 28 days. Shifting these payments earlier would capture significant savings."
            confidence={88}
            category="recommendation"
            impact="$8,400 annual savings"
            onAccept={() => console.log('Accepted')}
            onReject={() => console.log('Rejected')}
          />
          <AIInsightCard 
            title="Cash Flow Forecast Alert"
            description="Based on historical patterns and current pending invoices, cash outflow is predicted to spike 35% next month."
            recommendation="Upcoming large payments include: Annual software licenses ($45K), quarterly consulting fees ($38K), and bulk office supply orders ($22K). Consider negotiating payment terms or preparing additional liquidity."
            confidence={94}
            category="prediction"
            impact="Plan for $105K additional cash requirement"
            onAccept={() => console.log('Accepted')}
            onReject={() => console.log('Rejected')}
          />
        </TabsContent>

        <TabsContent value="optimization" className="space-y-3">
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
        </TabsContent>

        <TabsContent value="fraud" className="space-y-3">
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

        <TabsContent value="predictions" className="space-y-3">
          <AIInsightCard 
            title="Cash Flow Forecast Alert"
            description="Based on historical patterns and current pending invoices, cash outflow is predicted to spike 35% next month."
            recommendation="Upcoming large payments include: Annual software licenses ($45K), quarterly consulting fees ($38K), and bulk office supply orders ($22K). Consider negotiating payment terms or preparing additional liquidity."
            confidence={94}
            category="prediction"
            impact="Plan for $105K additional cash requirement"
            onAccept={() => console.log('Accepted')}
            onReject={() => console.log('Rejected')}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
