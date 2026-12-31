import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const logoutMock = jest.fn();
const switchOrgMock = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: jest.fn() }),
  usePathname: () => "/dashboard",
}));

jest.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme: jest.fn() }),
}));

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({
    user: { full_name: "Ananya Rao", email: "ananya@oakwood.in" },
    activeOrg: { id: "org-1", name: "Oakwood", currency: "INR" },
    memberships: [
      {
        id: "m-1",
        role: "owner",
        is_active: true,
        organization: { id: "org-1", name: "Oakwood", currency: "INR" },
      },
    ],
    isLoading: false,
    logout: logoutMock,
    switchOrg: switchOrgMock,
  }),
}));

import DashboardLayout from "@/app/(dashboard)/layout";

describe("DashboardLayout", () => {
  it("renders sidebar navigation, user info, and handles logout", async () => {
    const user = userEvent.setup();
    const { getByText, getByRole } = render(
      <DashboardLayout>
        <div>Page Content</div>
      </DashboardLayout>
    );
    expect(getByText("Page Content")).toBeInTheDocument();
    expect(getByText("Ananya Rao")).toBeInTheDocument();

    await user.click(getByRole("button", { name: /sign out/i }));
    expect(logoutMock).toHaveBeenCalledTimes(1);
  });
});
