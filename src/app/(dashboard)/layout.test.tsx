import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const logoutMock = jest.fn();
const switchOrgMock = jest.fn();
const replaceMock = jest.fn();

let mockPathname = "/dashboard";
let mockRole: "owner" | "admin" | "staff" | "tenant" | null = "owner";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
  usePathname: () => mockPathname,
}));

jest.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme: jest.fn() }),
}));

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({
    user: { full_name: "Ananya Rao", email: "ananya@oakwood.in" },
    activeOrg: mockRole ? { id: "org-1", name: "Oakwood", currency: "INR" } : null,
    activeRole: mockRole,
    activeMembership: mockRole
      ? {
          id: "m-1",
          role: mockRole,
          is_active: true,
          organization: { id: "org-1", name: "Oakwood", currency: "INR" },
        }
      : null,
    memberships: mockRole
      ? [
          {
            id: "m-1",
            role: mockRole,
            is_active: true,
            organization: { id: "org-1", name: "Oakwood", currency: "INR" },
          },
        ]
      : [],
    isLoading: false,
    logout: logoutMock,
    switchOrg: switchOrgMock,
  }),
}));

import DashboardLayout from "@/app/(dashboard)/layout";

describe("DashboardLayout", () => {
  beforeEach(() => {
    mockPathname = "/dashboard";
    mockRole = "owner";
    logoutMock.mockClear();
    switchOrgMock.mockClear();
    replaceMock.mockClear();
  });

  it("renders sidebar navigation for owner, user info, and handles logout", async () => {
    const user = userEvent.setup();
    const { getByText, getByRole } = render(
      <DashboardLayout>
        <div>Page Content</div>
      </DashboardLayout>
    );
    expect(getByText("Page Content")).toBeInTheDocument();
    expect(getByText("Ananya Rao")).toBeInTheDocument();
    expect(getByRole("link", { name: "Team & Roles" })).toBeInTheDocument();
    expect(getByRole("link", { name: "Rent & Ledger" })).toBeInTheDocument();

    await user.click(getByRole("button", { name: /sign out/i }));
    expect(logoutMock).toHaveBeenCalledTimes(1);
  });

  it("hides Tenant Portal link for owner and redirects owner visiting /tenant-portal to /dashboard", () => {
    mockRole = "owner";
    mockPathname = "/tenant-portal";
    const { queryByRole } = render(
      <DashboardLayout>
        <div>Tenant Portal</div>
      </DashboardLayout>
    );

    expect(queryByRole("link", { name: "Tenant Portal" })).not.toBeInTheDocument();
    expect(replaceMock).toHaveBeenCalledWith("/dashboard");
  });

  it("hides admin-only links for staff role", () => {
    mockRole = "staff";
    const { queryByRole, getByRole } = render(
      <DashboardLayout>
        <div>Staff Content</div>
      </DashboardLayout>
    );

    expect(getByRole("link", { name: "Properties & Units" })).toBeInTheDocument();
    expect(queryByRole("link", { name: "Team & Roles" })).not.toBeInTheDocument();
    expect(queryByRole("link", { name: "Rent & Ledger" })).not.toBeInTheDocument();
  });

  it("redirects tenant from /dashboard to /tenant-portal", () => {
    mockRole = "tenant";
    mockPathname = "/dashboard";
    render(
      <DashboardLayout>
        <div>Dashboard Content</div>
      </DashboardLayout>
    );

    expect(replaceMock).toHaveBeenCalledWith("/tenant-portal");
  });

  it("redirects staff visiting /team to /unauthorized", () => {
    mockRole = "staff";
    mockPathname = "/team";
    const { getByText } = render(
      <DashboardLayout>
        <div>Team Content</div>
      </DashboardLayout>
    );

    expect(getByText("Access restricted")).toBeInTheDocument();
    expect(replaceMock).toHaveBeenCalledWith("/unauthorized");
  });

  it("redirects user with no active membership to /unauthorized", () => {
    mockRole = null;
    mockPathname = "/dashboard";
    const { getByText } = render(
      <DashboardLayout>
        <div>No Membership Content</div>
      </DashboardLayout>
    );

    expect(getByText("Access restricted")).toBeInTheDocument();
    expect(replaceMock).toHaveBeenCalledWith("/unauthorized");
  });

  it("shows tenant-only navigation and hides org switcher on /tenant-portal", () => {
    mockRole = "tenant";
    mockPathname = "/tenant-portal";
    const { getByRole, queryByRole } = render(
      <DashboardLayout>
        <div>Tenant Portal Content</div>
      </DashboardLayout>
    );

    expect(getByRole("link", { name: "Tenant Portal" })).toBeInTheDocument();
    expect(getByRole("link", { name: "Settings" })).toBeInTheDocument();
    expect(queryByRole("link", { name: "Properties & Units" })).not.toBeInTheDocument();
    expect(queryByRole("button", { name: /Oakwood/i })).not.toBeInTheDocument();
  });
});
