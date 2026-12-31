import {
  BILLING_LABELS,
  INITIAL_INVOICE_FORM,
  RAZORPAY_CHECKOUT_SCRIPT_URL,
  RAZORPAY_THEME_COLOR,
} from "@/constants/billing";

describe("billing constants", () => {
  it("defines Razorpay checkout configuration", () => {
    expect(RAZORPAY_CHECKOUT_SCRIPT_URL).toBe(
      "https://checkout.razorpay.com/v1/checkout.js"
    );
    expect(RAZORPAY_THEME_COLOR).toMatch(/^#[0-9A-F]{6}$/i);
  });

  it("provides non-empty billing labels", () => {
    Object.values(BILLING_LABELS).forEach((labelValue) => {
      expect(labelValue.length).toBeGreaterThan(0);
    });
  });

  it("initializes invoice form with empty strings", () => {
    Object.values(INITIAL_INVOICE_FORM).forEach((fieldValue) => {
      expect(fieldValue).toBe("");
    });
    expect(Object.keys(INITIAL_INVOICE_FORM)).toEqual(
      expect.arrayContaining([
        "lease",
        "tenant",
        "invoice_number",
        "billing_period_start",
        "billing_period_end",
        "due_date",
        "amount_due",
        "notes",
      ])
    );
  });
});
