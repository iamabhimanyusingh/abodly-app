import { render } from "@testing-library/react";

const logoutMock = jest.fn();

jest.mock("@/components/providers/auth-provider", () => ({
  useAuth: () => ({
    user: { id: "u-1", email: "tenant@example.com" },
    activeRole: "tenant",
    logout: logoutMock,
  }),
}));

import UnauthorizedPage from "@/app/unauthorized/page";

describe("UnauthorizedPage", () => {
  it("renders 403 access restricted message and role home link", () => {
    const { getByText, getByRole } = render(<UnauthorizedPage />);
    expect(getByText("Access restricted")).toBeInTheDocument();
    expect(getByRole("link", { name: /return to tenant portal/i })).toHaveAttribute(
      "href",
      "/tenant-portal"
    );
    expect(getByRole("button", { name: /sign out/i })).toBeInTheDocument();
  });
});
