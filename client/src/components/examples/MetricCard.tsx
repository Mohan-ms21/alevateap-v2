import MetricCard from '../MetricCard';
import { FileText, CheckCircle2, AlertCircle, DollarSign } from 'lucide-react';

export default function MetricCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-8">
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
  );
}
