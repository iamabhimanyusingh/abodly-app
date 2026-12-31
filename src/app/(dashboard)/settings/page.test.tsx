import { render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const refreshUserMock = jest.fn().mockResolvedValue(null);

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({
    user: { email: "ananya@oakwood.in", full_name: "Ananya Rao", phone: "9876543210" },
    activeOrg: { id: "org-1", name: "Oakwood", slug: "oakwood", currency: "INR", timezone: "Asia/Kolkata" },
    refreshUser: refreshUserMock,
  }),
}));

jest.mock("@/lib/api", () => ({
  api: { patch: jest.fn().mockResolvedValue({}) },
}));

import SettingsPage from "@/app/(dashboard)/settings/page";
import { api } from "@/lib/api";

describe("SettingsPage", () => {
  it("saves profile and organization settings", async () => {
    const user = userEvent.setup();
    const { getByRole, findByText } = render(<SettingsPage />);

    await user.click(getByRole("button", { name: /save profile/i }));
    await waitFor(() => expect(api.patch).toHaveBeenCalled());
    expect(await findByText("Profile updated.")).toBeInTheDocument();

    await user.click(getByRole("button", { name: /save organization/i }));
    expect(await findByText("Organization settings updated.")).toBeInTheDocument();
  });
});
