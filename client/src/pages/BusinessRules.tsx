import BusinessRuleCard from "@/components/BusinessRuleCard";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function BusinessRules() {
  return (
    <div className="space-y-5" data-testid="page-business-rules">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Business Rules</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">Manage automation rules and workflows</p>
        </div>
        <Button size="sm" data-testid="button-create-rule">
          <Plus className="h-4 w-4 mr-2" />
          Create Rule
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <BusinessRuleCard 
          name="Auto-Approve Small Purchases"
          description="Automatically approve invoices under $500 from verified vendors with matching PO numbers."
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
        <BusinessRuleCard 
          name="GL Code Assignment for IT Services"
          description="Automatically assign GL code 6500 to all invoices from IT service vendors."
          ruleType="GL Coding Rule"
          isActive={true}
          performance={{
            invoicesProcessed: 156,
            timesSaved: "~8 hours/month"
          }}
          onToggle={(active) => console.log('Toggle:', active)}
          onEdit={() => console.log('Edit rule')}
          onDelete={() => console.log('Delete rule')}
        />
        <BusinessRuleCard 
          name="Flag Price Variances"
          description="Create exception for invoices with >10% price variance from PO line items."
          ruleType="Exception Rule"
          isActive={true}
          aiGenerated={true}
          performance={{
            invoicesProcessed: 89,
            timesSaved: "~4 hours/month"
          }}
          onToggle={(active) => console.log('Toggle:', active)}
          onEdit={() => console.log('Edit rule')}
          onDelete={() => console.log('Delete rule')}
        />
      </div>
    </div>
  );
}
