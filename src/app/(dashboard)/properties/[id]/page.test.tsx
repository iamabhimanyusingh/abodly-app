import { render, waitFor } from "@testing-library/react";

jest.mock("next/navigation", () => ({
  useParams: () => ({ id: "p-1" }),
}));

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({ activeOrg: { id: "org-1", name: "Oakwood", currency: "INR" } }),
}));

jest.mock("@/lib/api", () => ({
  api: { get: jest.fn(), post: jest.fn() },
}));

import PropertyDetailPage from "@/app/(dashboard)/properties/[id]/page";
import { api } from "@/lib/api";

describe("PropertyDetailPage", () => {
  it("loads property details and its units", async () => {
    (api.get as jest.Mock)
      .mockResolvedValueOnce({
        id: "p-1",
        organization: "org-1",
        name: "Oakwood Heights",
        address_line1: "123 MG Road",
        city: "Bengaluru",
        state: "Karnataka",
        postal_code: "560001",
        property_type: "residential",
        total_units: 10,
      })
      .mockResolvedValueOnce([
        {
          id: "u-1",
          unit_number: "A-101",
          floor: "1",
          bedrooms: 2,
          bathrooms: 2,
          monthly_rent: "25000.00",
          deposit_amount: "50000.00",
          status: "occupied",
        },
      ]);

    const { getByText } = render(<PropertyDetailPage />);
    await waitFor(() => expect(getByText("Oakwood Heights")).toBeInTheDocument());
    expect(getByText("A-101")).toBeInTheDocument();
  });
});
