import { render, waitFor } from "@testing-library/react";

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({ activeOrg: { id: "org-1", name: "Oakwood", currency: "INR" } }),
}));

jest.mock("@/lib/api", () => ({
  api: { get: jest.fn(), post: jest.fn() },
}));

import LeasesPage from "@/app/(dashboard)/leases/page";
import { api } from "@/lib/api";

describe("LeasesPage", () => {
  it("loads and displays lease table", async () => {
    (api.get as jest.Mock).mockImplementation((path: string) => {
      if (path === "/leases/") {
        return Promise.resolve([
          {
            id: "l-1",
            unit: "u-1",
            unit_number: "A-101",
            tenant: "t-1",
            tenant_name: "Aarav Sharma",
            start_date: "2027-01-01",
            end_date: "2027-12-31",
            monthly_rent: "25000.00",
            rent_due_day: 1,
            status: "active",
          },
        ]);
      }
      return Promise.resolve([]);
    });

    const { getByText } = render(<LeasesPage />);
    await waitFor(() => expect(getByText("Aarav Sharma")).toBeInTheDocument());
    expect(getByText("A-101")).toBeInTheDocument();
  });
});
