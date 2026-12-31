import { render, screen } from "@testing-library/react";

import { Badge } from "@/components/ui/badge";

describe("Badge", () => {
  it("renders children with default and custom variants", () => {
    const { rerender } = render(<Badge>Active</Badge>);
    expect(screen.getByText("Active")).toHaveClass("bg-primary");

    rerender(<Badge variant="success">Paid</Badge>);
    expect(screen.getByText("Paid")).toHaveClass("text-emerald-700");

    rerender(<Badge variant="destructive">Overdue</Badge>);
    expect(screen.getByText("Overdue")).toHaveClass("text-destructive");

    rerender(
      <Badge variant="outline" className="custom-badge">
        Draft
      </Badge>
    );
    expect(screen.getByText("Draft")).toHaveClass("custom-badge");
  });
});
