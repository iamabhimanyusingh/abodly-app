import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme: jest.fn() }),
}));

import { LandingMobileMenu } from "@/components/shared/landing-mobile-menu";

describe("LandingMobileMenu", () => {
  it("opens mobile menu on toggle click", async () => {
    const user = userEvent.setup();
    const { getByRole, getByText } = render(<LandingMobileMenu />);
    await user.click(getByRole("button", { name: /toggle navigation menu/i }));
    expect(getByText("Features")).toBeInTheDocument();
  });
});
