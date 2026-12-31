import { render, waitFor } from "@testing-library/react";

jest.mock("next/navigation", () => ({
  useParams: () => ({ token: "magic-tok-1" }),
}));

jest.mock("@/lib/api", () => ({
  api: { get: jest.fn(), patch: jest.fn() },
}));

import VendorMagicLinkPortalPage from "@/app/vendor-portal/[token]/page";
import { api } from "@/lib/api";

describe("VendorMagicLinkPortalPage", () => {
  it("renders active work order", async () => {
    (api.get as jest.Mock).mockResolvedValueOnce({
      organization_name: "Oakwood Estates",
      vendor_name: "Kaveri Plumbing",
      vendor_specialty: "plumbing",
      expires_at: "2027-02-01T00:00:00Z",
      ticket: {
        id: "m-1",
        title: "Kitchen sink leak",
        description: "Replace P-trap",
        category: "plumbing",
        priority: "high",
        status: "in_progress",
        property_name: "Oakwood Heights",
        unit_number: "4B",
      },
    });

    const { getByText } = render(<VendorMagicLinkPortalPage />);
    await waitFor(() => expect(getByText("Kitchen sink leak")).toBeInTheDocument());
    expect(getByText("Kaveri Plumbing")).toBeInTheDocument();
  });

  it("renders expired state on API error", async () => {
    (api.get as jest.Mock).mockRejectedValueOnce(new Error("Expired link"));
    const { findByText } = render(<VendorMagicLinkPortalPage />);
    expect(await findByText("Link expired or invalid")).toBeInTheDocument();
  });
});
