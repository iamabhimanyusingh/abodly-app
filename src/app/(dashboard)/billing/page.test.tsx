import { render, waitFor } from "@testing-library/react";

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({ activeOrg: { id: "org-1", name: "Oakwood", currency: "INR" } }),
}));

jest.mock("@/components/shared/toast-provider", () => ({
  useToast: () => ({ showToast: jest.fn() }),
}));

jest.mock("@/lib/api", () => ({
  api: { get: jest.fn(), post: jest.fn() },
}));

import BillingPage from "@/app/(dashboard)/billing/page";
import { api } from "@/lib/api";

describe("BillingPage", () => {
  it("renders invoices KPI summary and invoice row", async () => {
    (api.get as jest.Mock).mockImplementation((path: string) => {
      if (path === "/invoices/") {
        return Promise.resolve([
          {
            id: "inv-1",
            lease: "l-1",
            tenant: "t-1",
            tenant_name: "Aarav Sharma",
            unit_number: "A-101",
            invoice_number: "INV-2027-0001",
            due_date: "2027-01-05",
            amount_due: "25000.00",
            amount_paid: "0.00",
            status: "unpaid",
          },
        ]);
      }
      return Promise.resolve([]);
    });

    const { getByText } = render(<BillingPage />);
    await waitFor(() => expect(getByText("INV-2027-0001")).toBeInTheDocument());
    expect(getByText("Aarav Sharma")).toBeInTheDocument();
  });
});
