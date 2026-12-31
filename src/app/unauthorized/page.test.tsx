import { render } from "@testing-library/react";

import UnauthorizedPage from "@/app/unauthorized/page";

describe("UnauthorizedPage", () => {
  it("renders 403 access restricted message", () => {
    const { getByText } = render(<UnauthorizedPage />);
    expect(getByText("Access restricted")).toBeInTheDocument();
  });
});
