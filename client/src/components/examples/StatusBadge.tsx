import StatusBadge from '../StatusBadge';

export default function StatusBadgeExample() {
  return (
    <div className="flex flex-wrap gap-2 p-8">
      <StatusBadge status="pending" />
      <StatusBadge status="matched" />
      <StatusBadge status="exception" />
      <StatusBadge status="approved" />
      <StatusBadge status="posted" />
      <StatusBadge status="paid" />
      <StatusBadge status="rejected" />
    </div>
  );
}
