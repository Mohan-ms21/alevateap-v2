import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import StatusBadge from "./StatusBadge";
import { MoreVertical, Eye, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Invoice {
  id: string;
  invoiceNumber: string;
  vendor: string;
  date: string;
  amount: string;
  status: string;
  aiConfidence?: number;
  exceptionType?: string;
}

interface InvoiceTableProps {
  invoices: Invoice[];
  onViewDetails?: (id: string) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
}

export default function InvoiceTable({ invoices, onViewDetails, onApprove, onReject }: InvoiceTableProps) {
  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <Checkbox data-testid="checkbox-select-all" />
            </TableHead>
            <TableHead className="font-medium">Invoice #</TableHead>
            <TableHead className="font-medium">Vendor</TableHead>
            <TableHead className="font-medium">Date</TableHead>
            <TableHead className="font-medium text-right">Amount</TableHead>
            <TableHead className="font-medium">Status</TableHead>
            <TableHead className="font-medium">AI Confidence</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow 
              key={invoice.id} 
              className="hover-elevate cursor-pointer" 
              data-testid={`row-invoice-${invoice.id}`}
              onClick={() => onViewDetails?.(invoice.invoiceNumber)}
            >
              <TableCell onClick={(e) => e.stopPropagation()}>
                <Checkbox data-testid={`checkbox-invoice-${invoice.id}`} />
              </TableCell>
              <TableCell className="font-mono font-medium">{invoice.invoiceNumber}</TableCell>
              <TableCell>{invoice.vendor}</TableCell>
              <TableCell className="text-sm text-muted-foreground">{invoice.date}</TableCell>
              <TableCell className="text-right font-mono font-medium">{invoice.amount}</TableCell>
              <TableCell>
                <div className="flex flex-col gap-1">
                  <StatusBadge status={invoice.status} />
                  {invoice.exceptionType && (
                    <Badge variant="outline" className="text-xs gap-1">
                      <AlertTriangle className="h-3 w-3" />
                      {invoice.exceptionType}
                    </Badge>
                  )}
                </div>
              </TableCell>
              <TableCell>
                {invoice.aiConfidence !== undefined && (
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${invoice.aiConfidence >= 90 ? 'bg-green-600' : invoice.aiConfidence >= 70 ? 'bg-chart-4' : 'bg-destructive'}`}
                        style={{ width: `${invoice.aiConfidence}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">{invoice.aiConfidence}%</span>
                  </div>
                )}
              </TableCell>
              <TableCell onClick={(e) => e.stopPropagation()}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" data-testid={`button-actions-${invoice.id}`}>
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onViewDetails?.(invoice.invoiceNumber)} data-testid={`action-view-${invoice.id}`}>
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </DropdownMenuItem>
                    {invoice.status === 'pending' && (
                      <>
                        <DropdownMenuItem onClick={() => onApprove?.(invoice.id)} data-testid={`action-approve-${invoice.id}`}>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Approve
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onReject?.(invoice.id)} data-testid={`action-reject-${invoice.id}`}>
                          <XCircle className="mr-2 h-4 w-4" />
                          Reject
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
