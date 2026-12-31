import { render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.mock("@/lib/api", () => ({
  api: { post: jest.fn() },
}));

import ForgotPasswordPage from "@/app/forgot-password/page";
import { api } from "@/lib/api";

describe("ForgotPasswordPage", () => {
  it("submits email and displays confirmation + dev link", async () => {
    (api.post as jest.Mock).mockResolvedValueOnce({
      detail: "Reset link sent.",
      dev_token: "tok-123",
    });
    const user = userEvent.setup();
    const { getByLabelText, getByRole, findByText } = render(<ForgotPasswordPage />);

    await user.type(getByLabelText(/email address/i), "owner@example.com");
    await user.click(getByRole("button", { name: /send reset link/i }));

    await waitFor(() => expect(api.post).toHaveBeenCalled());
    expect(await findByText(/Reset link sent/i)).toBeInTheDocument();
    expect(await findByText(/tok-123/)).toBeInTheDocument();
  });
});
