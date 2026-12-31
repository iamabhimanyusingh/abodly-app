import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const setThemeMock = jest.fn();

jest.mock("next-themes", () => ({
  useTheme: () => ({
    resolvedTheme: "light",
    setTheme: setThemeMock,
  }),
}));

import { ThemeToggle } from "@/components/shared/theme-toggle";

describe("ThemeToggle", () => {
  it("switches from light to dark on click", async () => {
    const user = userEvent.setup();
    const { getByRole } = render(<ThemeToggle />);
    await user.click(getByRole("button", { name: /toggle theme/i }));
    expect(setThemeMock).toHaveBeenCalledWith("dark");
  });
});
