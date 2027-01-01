import { render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const refreshUserMock = jest.fn().mockResolvedValue(null);
const logoutMock = jest.fn();

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({
    user: { email: "ananya@oakwood.in", full_name: "Ananya Rao", phone: "9876543210" },
    activeOrg: { id: "org-1", name: "Oakwood", slug: "oakwood", currency: "INR", timezone: "Asia/Kolkata" },
    activeRole: "owner",
    refreshUser: refreshUserMock,
    logout: logoutMock,
  }),
}));

jest.mock("@/lib/api", () => ({
  api: {
    patch: jest.fn().mockResolvedValue({}),
    delete: jest.fn().mockResolvedValue(undefined),
  },
}));

import SettingsPage from "@/app/(dashboard)/settings/page";
import { api } from "@/lib/api";

describe("SettingsPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("saves profile and organization settings", async () => {
    const user = userEvent.setup();
    const { getByRole, findByText } = render(<SettingsPage />);

    await user.click(getByRole("button", { name: /save profile/i }));
    await waitFor(() => expect(api.patch).toHaveBeenCalled());
    expect(await findByText("Profile updated.")).toBeInTheDocument();

    await user.click(getByRole("button", { name: /save organization/i }));
    expect(await findByText("Organization settings updated.")).toBeInTheDocument();
  });

  it("deletes account after password confirmation and logs out", async () => {
    const user = userEvent.setup();
    const { getByRole, getByLabelText } = render(<SettingsPage />);

    await user.click(getByRole("button", { name: /delete account/i }));
    await user.type(getByLabelText(/current password/i), "StrongPassword123");
    await user.click(getByRole("button", { name: /confirm delete/i }));

    await waitFor(() =>
      expect(api.delete).toHaveBeenCalledWith("/auth/me/", {
        body: { password: "StrongPassword123" },
        skipOrg: true,
      })
    );
    expect(logoutMock).toHaveBeenCalledTimes(1);
  });
});
