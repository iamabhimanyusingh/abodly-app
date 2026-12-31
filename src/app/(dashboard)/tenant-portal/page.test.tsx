import { render, waitFor } from "@testing-library/react";

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({ activeOrg: { id: "org-1", name: "Oakwood", currency: "INR" } }),
}));

jest.mock("@/lib/api", () => ({
  api: { get: jest.fn(), post: jest.fn() },
}));

import TenantPortalPage from "@/app/(dashboard)/tenant-portal/page";
import { api } from "@/lib/api";

describe("TenantPortalPage", () => {
  it("renders tenant portal summary and invoices", async () => {
    (api.get as jest.Mock).mockImplementation((path: string) => {
      if (path === "/invoices/") {
        return Promise.resolve([
          {
            id: "inv-1",
            tenant: "t-1",
            tenant_name: "Aarav Sharma",
            invoice_number: "INV-2027-0001",
            due_date: "2027-01-05",
            amount_due: "25000.00",
            status: "unpaid",
          },
        ]);
      }
      return Promise.resolve([]);
    });

    const { getByText } = render(<TenantPortalPage />);
    await waitFor(() => expect(getByText("INV-2027-0001")).toBeInTheDocument());
  });
});
