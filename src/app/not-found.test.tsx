import { render } from "@testing-library/react";

import NotFoundPage from "@/app/not-found";

describe("NotFoundPage", () => {
  it("renders 404 message", () => {
    const { getByText } = render(<NotFoundPage />);
    expect(getByText("Page not found")).toBeInTheDocument();
  });
});
