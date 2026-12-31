import { ApiError } from "@/lib/api";
import { cn, extractErrorMessage, formatCurrency, formatDate } from "@/lib/utils";

describe("utils", () => {
  it("merges Tailwind classes with cn()", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("formats currency values", () => {
    const formatted = formatCurrency(25000, "INR");
    expect(formatted).toContain("25,000");
  });

  it("formats dates safely and handles empty values", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatDate("2027-01-15")).toContain("2027");
  });

  it("extracts messages from ApiError, Error, and unknown values", () => {
    expect(extractErrorMessage(new ApiError("Bad request", 400))).toBe("Bad request");
    expect(extractErrorMessage(new Error("Boom"))).toBe("Boom");
    expect(extractErrorMessage("oops")).toBe("Something went wrong. Please try again.");
  });
});
