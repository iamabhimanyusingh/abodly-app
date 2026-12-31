import { Badge } from "@/components/ui/badge";

type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "success"
  | "warning";

const STATUS_VARIANT_MAP: Record<string, BadgeVariant> = {
  // Positive
  occupied: "success",
  active: "success",
  paid: "success",
  captured: "success",
  approved: "success",
  accepted: "success",
  resolved: "success",
  closed: "success",
  // Warning
  maintenance: "warning",
  partial: "warning",
  pending: "warning",
  high: "warning",
  on_hold: "warning",
  expired: "warning",
  terminated: "warning",
  // Destructive
  overdue: "destructive",
  failed: "destructive",
  rejected: "destructive",
  urgent: "destructive",
  // Neutral / default
  vacant: "secondary",
  draft: "secondary",
  unpaid: "secondary",
  void: "secondary",
  low: "secondary",
  medium: "secondary",
  open: "secondary",
  in_progress: "secondary",
  revoked: "secondary",
  refunded: "secondary",
};

interface StatusBadgeProps {
  statusValue: string;
  className?: string;
}

export function StatusBadge({ statusValue, className = "" }: StatusBadgeProps) {
  const badgeVariant = STATUS_VARIANT_MAP[statusValue] ?? "outline";
  const displayLabel = statusValue.replace(/_/g, " ");

  return (
    <Badge variant={badgeVariant} className={`capitalize ${className}`}>
      {displayLabel}
    </Badge>
  );
}
