import { render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({ activeOrg: { id: "org-1", name: "Oakwood", currency: "INR" } }),
}));

jest.mock("@/lib/api", () => ({
  api: {
    get: jest.fn((path: string) => {
      if (path === "/leases/") {
        return Promise.resolve([
          {
            id: "l-1",
            unit: "u-1",
            unit_number: "A-101",
            start_date: "2027-01-01",
            end_date: "2027-12-31",
            monthly_rent: "25000",
            status: "active",
          },
        ]);
      }
      if (path === "/invoices/") {
        return Promise.resolve([
          {
            id: "i-1",
            invoice_number: "INV-001",
            unit_number: "A-101",
            tenant: "t-1",
            due_date: "2027-01-05",
            amount_due: "25000",
            status: "unpaid",
          },
        ]);
      }
      if (path === "/maintenance-requests/") {
        return Promise.resolve([
          {
            id: "m-1",
            title: "Leaking faucet",
            category: "plumbing",
            priority: "high",
            status: "open",
            created_at: "2027-01-02T00:00:00Z",
          },
        ]);
      }
      return Promise.resolve([]);
    }),
    post: jest.fn().mockResolvedValue({}),
    upload: jest.fn().mockResolvedValue({ url: "https://example.com/photo.jpg" }),
  },
}));

import TenantPortalPage from "@/app/(dashboard)/tenant-portal/page";
import { api } from "@/lib/api";

describe("TenantPortalPage", () => {
  beforeEach(() => jest.clearAllMocks());

  it("renders tenant leases, invoices, and maintenance requests", async () => {
    const { findByText, getByText } = render(<TenantPortalPage />);
    expect(await findByText("Unit A-101")).toBeInTheDocument();
    expect(getByText("INV-001")).toBeInTheDocument();
    expect(getByText("Leaking faucet")).toBeInTheDocument();
  });

  it("submits a new maintenance request from the Report an Issue modal", async () => {
    const user = userEvent.setup();
    const { findByRole, getByLabelText, getByRole } = render(<TenantPortalPage />);

    const reportButton = await findByRole("button", { name: /report an issue/i });
    await user.click(reportButton);
    await user.type(getByLabelText(/^title$/i), "Broken hinge");
    await user.type(getByLabelText(/^description$/i), "Cabinet door hinge snapped");
    await user.click(getByRole("button", { name: /submit request/i }));

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith(
        "/maintenance-requests/",
        expect.objectContaining({
          unit: "u-1",
          title: "Broken hinge",
          description: "Cabinet door hinge snapped",
        })
      )
    );
  }, 15000);
});
