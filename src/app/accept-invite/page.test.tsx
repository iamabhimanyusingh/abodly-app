import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const replaceMock = jest.fn();

jest.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("token=inv-123"),
  useRouter: () => ({ replace: replaceMock }),
}));

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({ refreshUser: jest.fn().mockResolvedValue(null) }),
}));

jest.mock("@/lib/api", () => ({
  api: { get: jest.fn(), post: jest.fn() },
  setTokens: jest.fn(),
  setActiveOrgId: jest.fn(),
}));

import AcceptInvitePage from "@/app/accept-invite/page";
import { api } from "@/lib/api";

describe("AcceptInvitePage", () => {
  it("loads invite preview and accepts invitation", async () => {
    (api.get as jest.Mock).mockResolvedValueOnce({
      id: "i-1",
      organization: "org-1",
      organization_name: "Oakwood Estates",
      email: "staff@oakwood.in",
      role: "admin",
      token: "inv-123",
      status: "pending",
      expires_at: "2027-02-01T00:00:00Z",
      is_expired: false,
      created_at: "2027-01-01T00:00:00Z",
    });
    (api.post as jest.Mock).mockResolvedValueOnce({
      organization: { id: "org-1" },
      tokens: { access: "a", refresh: "r" },
    });

    const user = userEvent.setup();
    const { findByText, getByLabelText, getByRole } = render(<AcceptInvitePage />);

    expect(await findByText(/Join Oakwood Estates/i)).toBeInTheDocument();
    await user.type(getByLabelText(/full name/i), "Staff Member");
    await user.type(getByLabelText(/create password/i), "StrongPass123");
    await user.click(getByRole("button", { name: /accept invitation/i }));

    expect(replaceMock).toHaveBeenCalledWith("/dashboard");
  });
});
