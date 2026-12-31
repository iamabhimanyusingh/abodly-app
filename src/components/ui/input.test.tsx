import { fireEvent, render, screen } from "@testing-library/react";

import { Input } from "@/components/ui/input";

describe("Input", () => {
  it("forwards attributes and fires change events", () => {
    const handleChange = jest.fn();
    render(
      <Input
        type="email"
        placeholder="owner@abodly.com"
        className="custom-input"
        onChange={handleChange}
      />
    );

    const emailInput = screen.getByPlaceholderText("owner@abodly.com");
    expect(emailInput).toHaveAttribute("type", "email");
    expect(emailInput).toHaveClass("custom-input");

    fireEvent.change(emailInput, { target: { value: "admin@abodly.com" } });
    expect(handleChange).toHaveBeenCalledTimes(1);
  });
});
