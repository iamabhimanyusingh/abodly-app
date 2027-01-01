import { render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const replaceMock = jest.fn();
const loginMock = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
}));

jest.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme: jest.fn() }),
}));

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({ login: loginMock }),
}));

jest.mock("@/lib/api", () => ({
  getActiveOrgId: () => "org-1",
}));

import LoginPage from "@/app/login/page";

describe("LoginPage", () => {
  beforeEach(() => jest.clearAllMocks());

  it("redirects owner to /dashboard after login", async () => {
    loginMock.mockResolvedValueOnce({
      memberships: [
        { role: "owner", is_active: true, organization: { id: "org-1" } },
      ],
    });
    const user = userEvent.setup();
    const { getByLabelText, getByRole } = render(<LoginPage />);

    await user.type(getByLabelText(/email address/i), "owner@example.com");
    await user.type(getByLabelText(/^password$/i), "password123");
    await user.click(getByRole("button", { name: /show password/i }));
    await user.click(getByRole("button", { name: /sign in/i }));

    await waitFor(() =>
      expect(loginMock).toHaveBeenCalledWith({
        email: "owner@example.com",
        password: "password123",
      })
    );
    expect(replaceMock).toHaveBeenCalledWith("/dashboard");
  });

  it("redirects tenant to /tenant-portal after login", async () => {
    loginMock.mockResolvedValueOnce({
      memberships: [
        { role: "tenant", is_active: true, organization: { id: "org-1" } },
      ],
    });
    const user = userEvent.setup();
    const { getByLabelText, getByRole } = render(<LoginPage />);

    await user.type(getByLabelText(/email address/i), "tenant@example.com");
    await user.type(getByLabelText(/^password$/i), "password123");
    await user.click(getByRole("button", { name: /sign in/i }));

    await waitFor(() =>
      expect(replaceMock).toHaveBeenCalledWith("/tenant-portal")
    );
  });

  it("redirects user with no active membership to /unauthorized", async () => {
    loginMock.mockResolvedValueOnce({ memberships: [] });
    const user = userEvent.setup();
    const { getByLabelText, getByRole } = render(<LoginPage />);

    await user.type(getByLabelText(/email address/i), "orphan@example.com");
    await user.type(getByLabelText(/^password$/i), "password123");
    await user.click(getByRole("button", { name: /sign in/i }));

    await waitFor(() =>
      expect(replaceMock).toHaveBeenCalledWith("/unauthorized")
    );
  });

  it("shows error message on failed login", async () => {
    loginMock.mockRejectedValueOnce(new Error("Invalid credentials"));
    const user = userEvent.setup();
    const { getByLabelText, getByRole, findByRole } = render(<LoginPage />);

    await user.type(getByLabelText(/email address/i), "bad@example.com");
    await user.type(getByLabelText(/^password$/i), "wrongpass");
    await user.click(getByRole("button", { name: /sign in/i }));

    expect(await findByRole("alert")).toHaveTextContent("Invalid credentials");
  });
});
