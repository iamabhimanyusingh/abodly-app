import { render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const replaceMock = jest.fn();
const registerMock = jest.fn().mockResolvedValue(undefined);
const refreshUserMock = jest.fn().mockResolvedValue(null);

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
}));

jest.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme: jest.fn() }),
}));

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({ register: registerMock, refreshUser: refreshUserMock }),
}));

jest.mock("@/lib/api", () => ({
  api: {
    post: jest.fn().mockResolvedValue({
      tokens: { access: "acc", refresh: "ref" },
      organization: { id: "org-1", name: "Oakwood" },
    }),
  },
  setTokens: jest.fn(),
  setActiveOrgId: jest.fn(),
}));

import TenantSignupPage from "@/app/tenant-signup/page";

describe("TenantSignupPage", () => {
  beforeEach(() => jest.clearAllMocks());

  it("shows error when passwords do not match", async () => {
    const user = userEvent.setup();
    const { getByLabelText, getByRole, findByText } = render(<TenantSignupPage />);

    await user.type(getByLabelText(/full name/i), "Riya Verma");
    await user.type(getByLabelText(/email address/i), "riya@example.com");
    await user.type(getByLabelText(/^password$/i), "Strong@123");
    await user.type(getByLabelText(/^confirm password$/i), "Mismatch@123");
    await user.click(getByRole("button", { name: /create tenant account/i }));

    expect(await findByText("Passwords do not match")).toBeInTheDocument();
    expect(registerMock).not.toHaveBeenCalled();
  });

  it("registers tenant with strong password and redirects to /tenant-portal", async () => {
    const user = userEvent.setup();
    const { getByLabelText, getByRole } = render(<TenantSignupPage />);

    await user.type(getByLabelText(/full name/i), "Riya Verma");
    await user.type(getByLabelText(/email address/i), "riya@example.com");
    await user.type(getByLabelText(/phone number/i), "9876543210");
    await user.type(getByLabelText(/^password$/i), "Strong@123");
    await user.type(getByLabelText(/^confirm password$/i), "Strong@123");
    await user.click(getByRole("button", { name: /create tenant account/i }));

    await waitFor(() =>
      expect(registerMock).toHaveBeenCalledWith({
        full_name: "Riya Verma",
        email: "riya@example.com",
        phone: "9876543210",
        organization_name: "Riya Verma's Home",
        password: "Strong@123",
        role: "tenant",
      })
    );
    expect(replaceMock).toHaveBeenCalledWith("/tenant-portal");
  }, 15000);
});
