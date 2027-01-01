import { loadRazorpayScript } from "@/lib/razorpay";

describe("loadRazorpayScript", () => {
  it("resolves true immediately when Razorpay is already present on window", async () => {
    window.Razorpay = jest.fn().mockImplementation(() => ({ open: jest.fn() }));
    await expect(loadRazorpayScript()).resolves.toBe(true);
    delete window.Razorpay;
  });
});
