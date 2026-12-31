import { render } from "@testing-library/react";

import { AbodlyLogo, AbodlyLogoAdaptive } from "@/components/shared/abodly-logo";

describe("AbodlyLogo", () => {
  it("renders light and dark logos with accessible alt text", () => {
    const { getByAltText, rerender } = render(<AbodlyLogo variant="light" />);
    expect(getByAltText("Abodly")).toHaveAttribute(
      "src",
      "/brand/abodly-logo-light.svg"
    );

    rerender(<AbodlyLogo variant="dark" />);
    expect(getByAltText("Abodly")).toHaveAttribute(
      "src",
      "/brand/abodly-logo-dark.svg"
    );
  });

  it("renders adaptive logo inside link when href is passed", () => {
    const { getByRole } = render(<AbodlyLogoAdaptive href="/dashboard" />);
    const link = getByRole("link");
    expect(link).toHaveAttribute("href", "/dashboard");
  });
});
