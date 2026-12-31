import { render } from "@testing-library/react";

jest.mock("next-themes", () => ({
  ThemeProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

import { ThemeProvider } from "@/components/providers/theme-provider";

describe("ThemeProvider", () => {
  it("renders children", () => {
    const { getByText } = render(
      <ThemeProvider>
        <div>Themed App</div>
      </ThemeProvider>
    );
    expect(getByText("Themed App")).toBeInTheDocument();
  });
});
