import AIInsightCard from '../AIInsightCard';

export default function AIInsightCardExample() {
  return (
    <div className="space-y-4 p-8 max-w-2xl">
      <AIInsightCard 
        title="Vendor Consolidation Opportunity"
        description="Analysis shows you're using 3 different office supply vendors. Consolidating to a single vendor could save $12,000 annually through volume discounts."
        recommendation="Based on historical spend patterns, Vendor A offers the best pricing for your typical order quantities. They match 94% of your current product needs and provide 15% bulk discounts."
        confidence={92}
        category="optimization"
        impact="$12,000 annual savings"
        onAccept={() => console.log('Accepted')}
        onReject={() => console.log('Rejected')}
      />
      <AIInsightCard 
        title="Potential Duplicate Invoice Detected"
        description="Invoice #INV-2024-0891 appears to be a duplicate of #INV-2024-0856 from the same vendor with identical amounts."
        recommendation="Both invoices have matching vendor, amount ($4,850), and service date (March 15, 2024). The invoice numbers differ only by a single digit, suggesting a re-submission error."
        confidence={98}
        category="fraud"
        impact="Prevented duplicate payment of $4,850"
        onAccept={() => console.log('Accepted')}
        onReject={() => console.log('Rejected')}
      />
    </div>
  );
}
