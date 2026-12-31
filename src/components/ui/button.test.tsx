import { fireEvent, render, screen } from "@testing-library/react";

import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("renders button variants and handles click events", () => {
    const handleClick = jest.fn();
    render(
      <Button variant="secondary" size="sm" onClick={handleClick}>
        Save
      </Button>
    );

    const actionButton = screen.getByRole("button", { name: "Save" });
    expect(actionButton).toHaveClass("bg-secondary", "h-8");
    fireEvent.click(actionButton);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("supports asChild rendering via Radix Slot", () => {
    render(
      <Button asChild variant="link">
        <a href="/dashboard">Go to dashboard</a>
      </Button>
    );

    const navLink = screen.getByRole("link", { name: "Go to dashboard" });
    expect(navLink).toHaveAttribute("href", "/dashboard");
    expect(navLink).toHaveClass("underline-offset-4");
  });
});
