import { type ReactNode } from "react";

import { cn } from "@/lib/utils";

interface KpiCardProps {
  metricTitle: string;
  metricValue: string | number;
  metricSubtitle?: string;
  headerBadge?: ReactNode;
  className?: string;
}

export function KpiCard({
  metricTitle,
  metricValue,
  metricSubtitle,
  headerBadge,
  className,
}: KpiCardProps) {
  return (
    <article
      className={cn(
        "flex flex-col justify-between gap-2 rounded-xl border border-border bg-card p-5",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-muted-foreground">
          {metricTitle}
        </span>
        {headerBadge}
      </div>
      <p className="font-display text-2xl font-bold tabular-nums">
        {metricValue}
      </p>
      {metricSubtitle && (
        <p className="text-xs font-medium text-muted-foreground">
          {metricSubtitle}
        </p>
      )}
    </article>
  );
}
