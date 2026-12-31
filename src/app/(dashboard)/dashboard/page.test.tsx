import { render, waitFor } from "@testing-library/react";

jest.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  BarChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Bar: () => null,
  PieChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Pie: () => null,
  Cell: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
}));

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({ activeOrg: { id: "org-1", name: "Oakwood", currency: "INR" } }),
}));

jest.mock("@/lib/api", () => ({
  api: { get: jest.fn() },
}));

import DashboardPage from "@/app/(dashboard)/dashboard/page";
import { api } from "@/lib/api";

describe("DashboardPage", () => {
  it("renders summary KPIs and quick actions", async () => {
    (api.get as jest.Mock).mockResolvedValueOnce({
      properties: 4,
      units: { total: 20, occupied: 18, vacant: 2, maintenance: 0, occupancy_rate: 90 },
      tenants: 18,
      leases: { active: 18 },
      maintenance: { open: 3, in_progress: 1, urgent: 1 },
      billing: {
        total_invoiced: "400000.00",
        total_collected: "360000.00",
        total_pending: "40000.00",
        unpaid_invoices_count: 2,
        overdue_invoices_count: 1,
      },
    });

    const { getByText } = render(<DashboardPage />);
    await waitFor(() => expect(getByText("90.0%")).toBeInTheDocument());
    expect(getByText("3 Active")).toBeInTheDocument();
    expect(getByText("Quick Actions")).toBeInTheDocument();
  });
});
