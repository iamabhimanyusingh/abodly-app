import { fireEvent, render, screen } from "@testing-library/react";

import { Select } from "@/components/ui/select";

describe("Select", () => {
  it("renders options and handles selection changes", () => {
    const handleChange = jest.fn();
    render(
      <Select aria-label="Property type" defaultValue="residential" onChange={handleChange}>
        <option value="residential">Residential</option>
        <option value="commercial">Commercial</option>
      </Select>
    );

    const selectControl = screen.getByLabelText("Property type");
    expect(selectControl).toHaveValue("residential");

    fireEvent.change(selectControl, { target: { value: "commercial" } });
    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(selectControl).toHaveValue("commercial");
  });
});
