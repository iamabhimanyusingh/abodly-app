import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("token=reset-abc"),
}));

jest.mock("@/lib/api", () => ({
  api: { post: jest.fn() },
}));

import ResetPasswordPage from "@/app/reset-password/page";
import { api } from "@/lib/api";

describe("ResetPasswordPage", () => {
  it("resets password with token from query param", async () => {
    (api.post as jest.Mock).mockResolvedValueOnce({ detail: "OK" });
    const user = userEvent.setup();
    const { getByLabelText, getByRole, findByText } = render(<ResetPasswordPage />);

    await user.type(getByLabelText(/^new password$/i), "NewPass1234");
    await user.type(getByLabelText(/confirm new password/i), "NewPass1234");
    await user.click(getByRole("button", { name: /update password/i }));

    expect(await findByText(/password has been updated/i)).toBeInTheDocument();
  });
});
