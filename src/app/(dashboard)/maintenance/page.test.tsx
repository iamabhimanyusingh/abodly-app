import { render, waitFor } from "@testing-library/react";

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({ activeOrg: { id: "org-1", name: "Oakwood", currency: "INR" } }),
}));

jest.mock("@/lib/api", () => ({
  api: { get: jest.fn(), post: jest.fn(), upload: jest.fn() },
}));

import MaintenancePage from "@/app/(dashboard)/maintenance/page";
import { api } from "@/lib/api";

describe("MaintenancePage", () => {
  it("loads and displays maintenance requests with vendor", async () => {
    (api.get as jest.Mock).mockImplementation((path: string) => {
      if (path === "/maintenance-requests/") {
        return Promise.resolve([
          {
            id: "m-1",
            unit: "u-1",
            unit_number: "A-101",
            vendor: "v-1",
            vendor_name: "Kaveri Plumbing",
            title: "Kitchen tap leak",
            description: "Dripping faucet",
            category: "plumbing",
            priority: "high",
            status: "open",
            created_at: "2027-01-01T00:00:00Z",
          },
        ]);
      }
      return Promise.resolve([]);
    });

    const { getByText } = render(<MaintenancePage />);
    await waitFor(() => expect(getByText("Kitchen tap leak")).toBeInTheDocument());
    expect(getByText("Kaveri Plumbing")).toBeInTheDocument();
  });
});
