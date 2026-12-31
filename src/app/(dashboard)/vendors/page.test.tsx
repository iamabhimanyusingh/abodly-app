import { render, waitFor } from "@testing-library/react";

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({ activeOrg: { id: "org-1", name: "Oakwood", currency: "INR" } }),
}));

jest.mock("@/lib/api", () => ({
  api: { get: jest.fn(), post: jest.fn() },
}));

import VendorsPage from "@/app/(dashboard)/vendors/page";
import { api } from "@/lib/api";

describe("VendorsPage", () => {
  it("renders vendors directory", async () => {
    (api.get as jest.Mock).mockResolvedValueOnce([
      {
        id: "v-1",
        name: "Kaveri Plumbing",
        company: "Kaveri Services",
        specialty: "plumbing",
        email: "kaveri@example.com",
        phone: "9876543210",
        open_tickets_count: 2,
      },
    ]);

    const { getByText } = render(<VendorsPage />);
    await waitFor(() => expect(getByText("Kaveri Plumbing")).toBeInTheDocument());
  });
});
