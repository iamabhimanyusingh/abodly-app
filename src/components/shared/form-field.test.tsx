import { render } from "@testing-library/react";

import { FormField } from "@/components/shared/form-field";

describe("FormField", () => {
  it("renders label, hint, input, and error", () => {
    const { getByText, getByLabelText } = render(
      <FormField
        fieldLabel="Phone Number"
        htmlFor="phone-input"
        hintText="Optional"
        errorMessage="Invalid phone"
      >
        <input id="phone-input" />
      </FormField>
    );
    expect(getByLabelText("Phone Number")).toBeInTheDocument();
    expect(getByText("Optional")).toBeInTheDocument();
    expect(getByText("Invalid phone")).toBeInTheDocument();
  });
});
