import BusinessRuleCard from '../BusinessRuleCard';

export default function BusinessRuleCardExample() {
  return (
    <div className="space-y-4 p-8 max-w-2xl">
      <BusinessRuleCard 
        name="Auto-Approve Small Purchases"
        description="Automatically approve invoices under $500 from verified suppliers with matching PO numbers."
        ruleType="Auto-Approval"
        isActive={true}
        aiGenerated={true}
        performance={{
          invoicesProcessed: 324,
          timesSaved: "~16 hours/month"
        }}
        onToggle={(active) => console.log('Toggle:', active)}
        onEdit={() => console.log('Edit rule')}
        onDelete={() => console.log('Delete rule')}
      />
      <BusinessRuleCard 
        name="Route High-Value Invoices"
        description="Send invoices over $10,000 to CFO for additional approval regardless of other criteria."
        ruleType="Routing Rule"
        isActive={true}
        performance={{
          invoicesProcessed: 47,
          timesSaved: "~2 hours/month"
        }}
        onToggle={(active) => console.log('Toggle:', active)}
        onEdit={() => console.log('Edit rule')}
        onDelete={() => console.log('Delete rule')}
      />
    </div>
  );
}
