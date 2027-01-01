import { render, screen } from "@testing-library/react";

import { PasswordChecklist } from "@/components/shared/password-checklist";

describe("PasswordChecklist", () => {
  it("shows Weak for short passwords and Strong when all rules pass", () => {
    const { rerender } = render(<PasswordChecklist password="abc" />);
    expect(screen.getByText("Weak")).toBeInTheDocument();

    rerender(<PasswordChecklist password="Strong@123" />);
    expect(screen.getByText("Strong")).toBeInTheDocument();
  });
});
