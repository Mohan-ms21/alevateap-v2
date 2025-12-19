import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ArrowRight, Clock, DollarSign } from "lucide-react";
import { useLocation } from "wouter";

interface DiscountInvoice {
  id: string;
  invoiceNumber: string;
  vendor: string;
  amount: number;
  discountAmount: number;
  discountDeadline: string;
  daysRemaining: number;
}

interface DiscountCalloutProps {
  invoices?: DiscountInvoice[];
}

const mockDiscountInvoices: DiscountInvoice[] = [
  { id: "1", invoiceNumber: "INV-2024-0891", vendor: "Office Supplies Co.", amount: 4850, discountAmount: 145.50, discountDeadline: "Dec 21, 2024", daysRemaining: 2 },
  { id: "2", invoiceNumber: "INV-2024-0893", vendor: "Tech Solutions Inc.", amount: 12400, discountAmount: 372.00, discountDeadline: "Dec 22, 2024", daysRemaining: 3 },
  { id: "3", invoiceNumber: "INV-2024-0897", vendor: "Consulting Partners", amount: 8200, discountAmount: 164.00, discountDeadline: "Dec 23, 2024", daysRemaining: 4 },
  { id: "4", invoiceNumber: "INV-2024-0899", vendor: "Cloud Services Ltd.", amount: 15600, discountAmount: 468.00, discountDeadline: "Dec 20, 2024", daysRemaining: 1 },
];

export default function DiscountCallout({ invoices = mockDiscountInvoices }: DiscountCalloutProps) {
  const [, navigate] = useLocation();
  
  const totalSavings = invoices.reduce((sum, inv) => sum + inv.discountAmount, 0);
  const urgentCount = invoices.filter(inv => inv.daysRemaining <= 2).length;

  if (invoices.length === 0) return null;

  return (
    <Card className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 border-emerald-200 dark:border-emerald-800" data-testid="discount-callout">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-md bg-emerald-100 dark:bg-emerald-900/50">
            <Sparkles className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-emerald-900 dark:text-emerald-100">Early Payment Discounts Available</h3>
              {urgentCount > 0 && (
                <Badge variant="destructive" className="text-xs">
                  <Clock className="h-3 w-3 mr-1" />
                  {urgentCount} expiring soon
                </Badge>
              )}
            </div>
            <p className="text-sm text-emerald-700 dark:text-emerald-300">
              <span className="font-bold text-lg text-emerald-600 dark:text-emerald-400">
                Save ${totalSavings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              {" "}by acting on {invoices.length} invoices with discount terms
            </p>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="hidden lg:flex items-center gap-4 mr-4">
            {invoices.slice(0, 3).map((inv) => (
              <div key={inv.id} className="text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                <DollarSign className="h-3 w-3" />
                <span className="font-mono">{inv.invoiceNumber}</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                  -${inv.discountAmount.toFixed(0)}
                </span>
              </div>
            ))}
            {invoices.length > 3 && (
              <span className="text-xs text-emerald-600 dark:text-emerald-400">
                +{invoices.length - 3} more
              </span>
            )}
          </div>
          <Button 
            onClick={() => navigate("/invoices?filter=discount")}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
            data-testid="button-view-discounts"
          >
            View All Discounts
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
