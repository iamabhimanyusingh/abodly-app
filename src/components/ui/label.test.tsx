import { render, screen } from "@testing-library/react";

import { Label } from "@/components/ui/label";

describe("Label", () => {
  it("associates label text with target control", () => {
    render(
      <div>
        <Label htmlFor="property-name" className="custom-label">
          Property Name
        </Label>
        <input id="property-name" />
      </div>
    );

    const labelElement = screen.getByText("Property Name");
    expect(labelElement).toHaveAttribute("for", "property-name");
    expect(labelElement).toHaveClass("custom-label");
  });
});
