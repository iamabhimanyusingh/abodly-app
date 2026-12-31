import { render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const replaceMock = jest.fn();
const registerMock = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
}));

jest.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme: jest.fn() }),
}));

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({ register: registerMock, refreshUser: jest.fn() }),
}));

import RegisterPage from "@/app/register/page";

describe("RegisterPage", () => {
  beforeEach(() => jest.clearAllMocks());

  it("switches between Owner and Tenant roles and submits Owner registration", async () => {
    registerMock.mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    const { getByRole, getByLabelText, getByText } = render(<RegisterPage />);

    await user.click(getByRole("radio", { name: /i'm a tenant/i }));
    expect(getByText("Create your tenant account")).toBeInTheDocument();

    await user.click(getByRole("radio", { name: /manage properties/i }));
    expect(getByText("Get started free")).toBeInTheDocument();

    await user.type(getByLabelText(/organization \/ portfolio name/i), "Oakwood");
    await user.type(getByLabelText(/full name/i), "Ananya Rao");
    await user.type(getByLabelText(/email address/i), "ananya@oakwood.in");
    await user.type(getByLabelText(/phone number/i), "9876543210");
    await user.type(getByLabelText(/^password$/i), "password123");
    await user.type(getByLabelText(/confirm password/i), "password123");
    await user.click(getByRole("checkbox"));
    await user.click(getByRole("button", { name: /create owner account/i }));

    await waitFor(() => expect(registerMock).toHaveBeenCalled());
    expect(replaceMock).toHaveBeenCalledWith("/dashboard");
  }, 15000);
});
