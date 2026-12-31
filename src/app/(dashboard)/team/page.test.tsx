import { render, waitFor } from "@testing-library/react";

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({ activeOrg: { id: "org-1", name: "Oakwood", currency: "INR" } }),
}));

jest.mock("@/lib/api", () => ({
  api: { get: jest.fn(), post: jest.fn() },
}));

import TeamPage from "@/app/(dashboard)/team/page";
import { api } from "@/lib/api";

describe("TeamPage", () => {
  it("renders team members list", async () => {
    (api.get as jest.Mock).mockImplementation((path: string) => {
      if (path === "/auth/members/") {
        return Promise.resolve([
          {
            id: "m-1",
            user: "u-1",
            user_full_name: "Ananya Rao",
            user_email: "ananya@oakwood.in",
            role: "owner",
            is_active: true,
            joined_at: "2027-01-01T00:00:00Z",
          },
        ]);
      }
      return Promise.resolve([]);
    });

    const { getByText } = render(<TeamPage />);
    await waitFor(() => expect(getByText("Ananya Rao")).toBeInTheDocument());
  });
});
