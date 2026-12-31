import { fireEvent, render, screen } from "@testing-library/react";

import { Textarea } from "@/components/ui/textarea";

describe("Textarea", () => {
  it("renders textarea and fires change events", () => {
    const handleChange = jest.fn();
    render(
      <Textarea
        placeholder="Describe the repair issue"
        className="custom-textarea"
        onChange={handleChange}
      />
    );

    const descriptionInput = screen.getByPlaceholderText("Describe the repair issue");
    expect(descriptionInput).toHaveClass("custom-textarea");

    fireEvent.change(descriptionInput, { target: { value: "Kitchen pipe leak" } });
    expect(handleChange).toHaveBeenCalledTimes(1);
  });
});
