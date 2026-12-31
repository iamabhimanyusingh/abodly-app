import { render } from "@testing-library/react";

jest.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme: jest.fn() }),
}));

import LandingPage from "@/app/page";

describe("LandingPage", () => {
  it("renders hero and FAQs sections", () => {
    const { getByText } = render(<LandingPage />);
    expect(
      getByText(/The all-in-one platform that scales with your properties/i)
    ).toBeInTheDocument();
    expect(getByText(/Property Management Software FAQs/i)).toBeInTheDocument();
  });
});
