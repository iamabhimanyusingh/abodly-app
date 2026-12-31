import { render } from "@testing-library/react";

import { StatusBadge } from "@/components/shared/status-badge";

describe("StatusBadge", () => {
  it("renders formatted status label", () => {
    const { getByText } = render(<StatusBadge statusValue="in_progress" />);
    expect(getByText("in progress")).toBeInTheDocument();
  });

  it("falls back to outline variant for unknown status", () => {
    const { getByText } = render(<StatusBadge statusValue="custom_state" />);
    expect(getByText("custom state")).toBeInTheDocument();
  });
});
