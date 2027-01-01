import { render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const replaceMock = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock, push: jest.fn() }),
  usePathname: () => "/dashboard",
}));

jest.mock("@/lib/api", () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
  },
  clearAuthStorage: jest.fn(),
  getAccessToken: jest.fn(),
  getActiveOrgId: jest.fn(),
  getRefreshToken: jest.fn(),
  setActiveOrgId: jest.fn(),
  setTokens: jest.fn(),
  setUnauthorizedHandler: jest.fn(),
}));

import { AuthProvider, useAuth } from "@/components/providers/auth-provider";
import { api, clearAuthStorage, getAccessToken, setActiveOrgId, setTokens } from "@/lib/api";

const MOCK_USER = {
  id: "u-1",
  email: "owner@example.com",
  full_name: "Ananya Rao",
  phone: "9876543210",
  is_active: true,
  created_at: "2027-01-01T00:00:00Z",
  updated_at: "2027-01-01T00:00:00Z",
  memberships: [
    {
      id: "m-1",
      role: "owner" as const,
      is_active: true,
      joined_at: "2027-01-01T00:00:00Z",
      organization: {
        id: "org-1",
        name: "Oakwood",
        slug: "oakwood",
        currency: "INR",
        timezone: "Asia/Kolkata",
        is_active: true,
        created_at: "2027-01-01T00:00:00Z",
        updated_at: "2027-01-01T00:00:00Z",
      },
    },
    {
      id: "m-2",
      role: "admin" as const,
      is_active: true,
      joined_at: "2027-01-01T00:00:00Z",
      organization: {
        id: "org-2",
        name: "Greenview",
        slug: "greenview",
        currency: "INR",
        timezone: "Asia/Kolkata",
        is_active: true,
        created_at: "2027-01-01T00:00:00Z",
        updated_at: "2027-01-01T00:00:00Z",
      },
    },
  ],
};

function Consumer() {
  const { user, activeOrg, isLoading, login, register, logout, switchOrg } = useAuth();
  if (isLoading) return <div>Loading auth...</div>;
  return (
    <div>
      <span>{user ? user.email : "Guest"}</span>
      <span>{activeOrg ? activeOrg.name : "No org"}</span>
      <button onClick={() => login({ email: "owner@example.com", password: "secret" })}>
        Login
      </button>
      <button
        onClick={() =>
          register({
            email: "new@example.com",
            password: "password123",
            full_name: "New User",
            organization_name: "New Org",
          })
        }
      >
        Register
      </button>
      <button onClick={() => switchOrg("org-2")}>Switch</button>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

describe("AuthProvider", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders guest state when no token exists", async () => {
    (getAccessToken as jest.Mock).mockReturnValue(null);
    const { getByText } = render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>
    );
    await waitFor(() => expect(getByText("Guest")).toBeInTheDocument());
  });

  it("hydrates user, switches org, logs in, registers, and logs out", async () => {
    const user = userEvent.setup();
    (getAccessToken as jest.Mock).mockReturnValue("tok");
    (api.get as jest.Mock).mockResolvedValue(MOCK_USER);
    (api.post as jest.Mock).mockImplementation((path: string) => {
      if (path === "/auth/login/") {
        return Promise.resolve({ access: "a1", refresh: "r1" });
      }
      return Promise.resolve({
        user: MOCK_USER,
        organization: MOCK_USER.memberships[0].organization,
        tokens: { access: "a2", refresh: "r2" },
      });
    });

    const { getByText, getByRole } = render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>
    );

    await waitFor(() => expect(getByText("owner@example.com")).toBeInTheDocument());
    expect(getByText("Oakwood")).toBeInTheDocument();

    await user.click(getByRole("button", { name: "Switch" }));
    expect(setActiveOrgId).toHaveBeenCalledWith("org-2");
    expect(getByText("Greenview")).toBeInTheDocument();

    await user.click(getByRole("button", { name: "Login" }));
    await waitFor(() => expect(setTokens).toHaveBeenCalledWith("a1", "r1"));

    await user.click(getByRole("button", { name: "Register" }));
    await waitFor(() => expect(setTokens).toHaveBeenCalledWith("a2", "r2"));

    await user.click(getByRole("button", { name: "Logout" }));
    expect(clearAuthStorage).toHaveBeenCalled();
    expect(replaceMock).toHaveBeenCalledWith("/login");
  });
});
