import * as allConstants from "@/constants/index";

describe("constants index barrel", () => {
  it("re-exports constants from all domain constant modules", () => {
    expect(allConstants.AUTH_LABELS).toBeDefined();
    expect(allConstants.BILLING_LABELS).toBeDefined();
    expect(allConstants.HTTP_STATUS).toBeDefined();
    expect(allConstants.DASHBOARD_LABELS).toBeDefined();
    expect(allConstants.MAINTENANCE_LABELS).toBeDefined();
    expect(allConstants.PROPERTY_LABELS).toBeDefined();
  });
});
