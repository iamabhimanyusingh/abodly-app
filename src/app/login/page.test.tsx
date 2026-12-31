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

import LoginPage from "@/app/login/page";

describe("LoginPage", () => {
  beforeEach(() => jest.clearAllMocks());

  it("submits credentials and redirects to /dashboard", async () => {
    loginMock.mockResolvedValueOnce(undefined);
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
