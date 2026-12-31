"use client";

import {
  Building2,
  CreditCard,
  FileText,
  Plus,
  ReceiptText,
  UserPlus,
  Video,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useAuth } from "@/components/providers/auth-provider";
import { KpiCard } from "@/components/shared/kpi-card";
import {
  ErrorState,
  LoadingState,
  PageHeader,
} from "@/components/shared/page-states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ROUTES } from "@/constants/common";
import {
  DASHBOARD_LABELS,
  DASHBOARD_QUICK_ACTIONS,
  UNIT_CHART_COLORS,
} from "@/constants/dashboard";
import { api } from "@/lib/api";
import { type DashboardSummary } from "@/lib/schemas";
import { extractErrorMessage, formatCurrency } from "@/lib/utils";

const QUICK_ACTION_ICONS = {
  property: Building2,
  lease: FileText,
  maintenance: Video,
  billing: CreditCard,
  team: UserPlus,
} as const;

export default function DashboardPage() {
  const { activeOrg } = useAuth();
  const [summaryData, setSummaryData] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const fetchSummary = useCallback(async () => {
    if (!activeOrg) return;
    setIsLoading(true);
    setLoadError(null);
    try {
      const responseData = await api.get<DashboardSummary>("/dashboard/summary/");
      setSummaryData(responseData);
    } catch (fetchError) {
      setLoadError(extractErrorMessage(fetchError));
    } finally {
      setIsLoading(false);
    }
  }, [activeOrg]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      if (!activeOrg) return;
      try {
        const responseData = await api.get<DashboardSummary>("/dashboard/summary/");
        if (isMounted) {
          setSummaryData(responseData);
          setLoadError(null);
        }
      } catch (fetchError) {
        if (isMounted) setLoadError(extractErrorMessage(fetchError));
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [activeOrg]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title={DASHBOARD_LABELS.PAGE_TITLE} description="Portfolio summary" />
        <LoadingState label={DASHBOARD_LABELS.LOADING} />
      </div>
    );
  }

  if (loadError || !summaryData) {
    return (
      <div className="space-y-6">
        <PageHeader title={DASHBOARD_LABELS.PAGE_TITLE} description="Portfolio summary" />
        <ErrorState
          message={loadError ?? "Unable to load summary."}
          onRetry={fetchSummary}
        />
      </div>
    );
  }

  const unitBreakdown = [
    { name: "Occupied", value: summaryData.units.occupied },
    { name: "Vacant", value: summaryData.units.vacant },
    { name: "Maintenance", value: summaryData.units.maintenance },
  ];

  const billingChartData = [
    { name: "Invoiced", amount: Number(summaryData.billing.total_invoiced) },
    { name: "Collected", amount: Number(summaryData.billing.total_collected) },
    { name: "Pending", amount: Number(summaryData.billing.total_pending) },
  ];

  const collectionRate =
    Number(summaryData.billing.total_invoiced) > 0
      ? (
          (Number(summaryData.billing.total_collected) /
            Number(summaryData.billing.total_invoiced)) *
          100
        ).toFixed(1)
      : "0.0";

  return (
    <div className="space-y-6">
      <PageHeader
        title={DASHBOARD_LABELS.PAGE_TITLE}
        description={`Live portfolio metrics for ${activeOrg?.name ?? "your organization"}`}
        action={
          <div className="flex flex-wrap gap-2">
            <Link href={ROUTES.MAINTENANCE}>
              <Button variant="outline" size="sm">
                <Video className="h-4 w-4 text-accent" />
                New Ticket
              </Button>
            </Link>
            <Link href={ROUTES.PROPERTIES}>
              <Button size="sm">
                <Plus className="h-4 w-4" />
                Add Property
              </Button>
            </Link>
          </div>
        }
      />

      <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          metricTitle={DASHBOARD_LABELS.RENT_COLLECTED}
          metricValue={formatCurrency(summaryData.billing.total_collected, activeOrg?.currency)}
          metricSubtitle={`of ${formatCurrency(summaryData.billing.total_invoiced, activeOrg?.currency)} invoiced`}
          headerBadge={
            <span className="whitespace-nowrap rounded-full bg-success-bg px-2 py-0.5 text-xs font-semibold text-[#14532D] dark:text-[#BBF7D0]">
              {collectionRate}% collected
            </span>
          }
        />

        <KpiCard
          metricTitle={DASHBOARD_LABELS.OCCUPANCY_RATE}
          metricValue={`${summaryData.units.occupancy_rate.toFixed(1)}%`}
          metricSubtitle={`${summaryData.units.occupied} occupied · ${summaryData.units.vacant} vacant · ${summaryData.properties} properties`}
          headerBadge={
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary-container text-primary">
              <Building2 className="h-4 w-4" />
            </span>
          }
        />

        <KpiCard
          metricTitle={DASHBOARD_LABELS.OPEN_MAINTENANCE}
          metricValue={`${summaryData.maintenance.open} Active`}
          metricSubtitle={`${summaryData.maintenance.urgent} urgent · ${summaryData.maintenance.in_progress} in progress`}
          headerBadge={
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-white">
              <Video className="h-4 w-4" />
            </span>
          }
        />

        <KpiCard
          metricTitle={DASHBOARD_LABELS.PENDING_RENT}
          metricValue={formatCurrency(summaryData.billing.total_pending, activeOrg?.currency)}
          metricSubtitle={`${summaryData.billing.unpaid_invoices_count} unpaid · ${summaryData.billing.overdue_invoices_count} overdue`}
          headerBadge={
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-warning-bg text-warning">
              <ReceiptText className="h-4 w-4" />
            </span>
          }
        />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle className="font-display">
              {DASHBOARD_LABELS.RENT_COLLECTION_CHART}
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Invoiced vs. collected vs. pending across {activeOrg?.name}
            </p>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={billingChartData}>
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  formatter={(tooltipValue) =>
                    formatCurrency(Number(tooltipValue ?? 0), activeOrg?.currency)
                  }
                />
                <Bar dataKey="amount" fill="#1D4ED8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="font-display">
              {DASHBOARD_LABELS.QUICK_ACTIONS}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {DASHBOARD_QUICK_ACTIONS.map((actionItem) => {
              const ActionIcon = QUICK_ACTION_ICONS[actionItem.iconKey];
              return (
                <Link
                  key={actionItem.href}
                  href={actionItem.href}
                  className="flex items-center gap-3 rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm font-medium transition-colors hover:border-primary/40 hover:bg-primary-container/50"
                >
                  <ActionIcon className="h-4 w-4 text-primary" />
                  <span>{actionItem.label}</span>
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle className="font-display">
              {DASHBOARD_LABELS.UNIT_BREAKDOWN_CHART}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex h-60 flex-col items-center justify-center gap-4 sm:flex-row">
            {summaryData.units.total === 0 ? (
              <p className="text-sm text-muted-foreground">
                Add units to visualize occupancy breakdown.
              </p>
            ) : (
              <>
                <div className="h-48 w-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={unitBreakdown}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={45}
                        outerRadius={72}
                        paddingAngle={3}
                      >
                        {unitBreakdown.map((unitSegment, segmentIndex) => (
                          <Cell
                            key={unitSegment.name}
                            fill={UNIT_CHART_COLORS[segmentIndex % UNIT_CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 text-sm">
                  {unitBreakdown.map((unitSegment, segmentIndex) => (
                    <div key={unitSegment.name} className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{
                          backgroundColor:
                            UNIT_CHART_COLORS[segmentIndex % UNIT_CHART_COLORS.length],
                        }}
                      />
                      <span className="text-muted-foreground">{unitSegment.name}:</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {unitSegment.value}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle className="font-display">
              {DASHBOARD_LABELS.PORTFOLIO_HEALTH}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-xs font-medium text-muted-foreground">
                {DASHBOARD_LABELS.ACTIVE_LEASES}
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
                {summaryData.leases.active}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-xs font-medium text-muted-foreground">
                {DASHBOARD_LABELS.TOTAL_TENANTS}
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
                {summaryData.tenants}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-xs font-medium text-muted-foreground">
                {DASHBOARD_LABELS.UNPAID_INVOICES}
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
                {summaryData.billing.unpaid_invoices_count}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-xs font-medium text-muted-foreground">
                {DASHBOARD_LABELS.OVERDUE_INVOICES}
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-error dark:text-red-400">
                {summaryData.billing.overdue_invoices_count}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
