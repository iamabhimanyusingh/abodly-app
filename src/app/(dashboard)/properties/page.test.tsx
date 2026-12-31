import { render, waitFor } from "@testing-library/react";

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({ activeOrg: { id: "org-1", name: "Oakwood", currency: "INR" } }),
}));

jest.mock("@/lib/api", () => ({
  api: { get: jest.fn(), post: jest.fn(), patch: jest.fn() },
}));

import PropertiesPage from "@/app/(dashboard)/properties/page";
import { api } from "@/lib/api";

describe("PropertiesPage", () => {
  it("loads and renders properties and units summary", async () => {
    (api.get as jest.Mock).mockImplementation((path: string) => {
      if (path === "/properties/") {
        return Promise.resolve([
          {
            id: "p-1",
            organization: "org-1",
            name: "Oakwood Heights",
            address_line1: "123 MG Road",
            city: "Bengaluru",
            state: "Karnataka",
            postal_code: "560001",
            country: "India",
            property_type: "residential",
            total_units: 10,
            unit_count: 1,
            created_at: "2027-01-01T00:00:00Z",
            updated_at: "2027-01-01T00:00:00Z",
          },
        ]);
      }
      return Promise.resolve([
        {
          id: "u-1",
          organization: "org-1",
          property: "p-1",
          unit_number: "A-101",
          floor: "1",
          bedrooms: 2,
          bathrooms: 2,
          monthly_rent: "25000.00",
          deposit_amount: "50000.00",
          status: "occupied",
          created_at: "2027-01-01T00:00:00Z",
          updated_at: "2027-01-01T00:00:00Z",
        },
      ]);
    });

    const { getByText } = render(<PropertiesPage />);
    await waitFor(() => expect(getByText("Oakwood Heights")).toBeInTheDocument());
    expect(getByText("100.0%")).toBeInTheDocument();
  });
});
