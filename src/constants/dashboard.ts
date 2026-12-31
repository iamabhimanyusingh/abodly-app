import { ROUTES } from "./common";

export const UNIT_CHART_COLORS = ["#15803D", "#1D4ED8", "#EA580C"] as const;

export const DASHBOARD_LABELS = {
  PAGE_TITLE: "Overview",
  LOADING: "Loading dashboard summary...",
  RENT_COLLECTED: "Rent Collected",
  OCCUPANCY_RATE: "Occupancy Rate",
  OPEN_MAINTENANCE: "Open Maintenance",
  PENDING_RENT: "Pending Rent",
  RENT_COLLECTION_CHART: "Rent Collection Overview",
  UNIT_BREAKDOWN_CHART: "Unit Status Breakdown",
  QUICK_ACTIONS: "Quick Actions",
  PORTFOLIO_HEALTH: "Portfolio Health",
  ACTIVE_LEASES: "Active Leases",
  TOTAL_TENANTS: "Total Tenants",
  UNPAID_INVOICES: "Unpaid / Partial Invoices",
  OVERDUE_INVOICES: "Overdue Invoices",
} as const;

export const DASHBOARD_QUICK_ACTIONS = [
  { href: ROUTES.PROPERTIES, label: "Add Property or Unit", iconKey: "property" },
  { href: ROUTES.LEASES, label: "Create New Lease", iconKey: "lease" },
  { href: ROUTES.MAINTENANCE, label: "New Maintenance Ticket", iconKey: "maintenance" },
  { href: ROUTES.BILLING, label: "Create Rent Invoice", iconKey: "billing" },
  { href: ROUTES.TEAM, label: "Invite Staff Member", iconKey: "team" },
] as const;
