import { render, waitFor } from "@testing-library/react";

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({ activeOrg: { id: "org-1", name: "Oakwood", currency: "INR" } }),
}));

jest.mock("@/lib/api", () => ({
  api: { get: jest.fn(), post: jest.fn() },
}));

import TenantsPage from "@/app/(dashboard)/tenants/page";
import { api } from "@/lib/api";

describe("TenantsPage", () => {
  it("loads and displays tenant directory", async () => {
    (api.get as jest.Mock).mockResolvedValueOnce([
      {
        id: "t-1",
        organization: "org-1",
        full_name: "Aarav Sharma",
        email: "aarav@example.com",
        phone: "9876543210",
        emergency_contact: "",
        created_at: "2027-01-01T00:00:00Z",
      },
    ]);

    const { getByText } = render(<TenantsPage />);
    await waitFor(() => expect(getByText("Aarav Sharma")).toBeInTheDocument());
    expect(getByText("aarav@example.com")).toBeInTheDocument();
  });
});
