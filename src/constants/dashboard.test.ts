import { ROUTES } from "@/constants/common";
import {
  DASHBOARD_LABELS,
  DASHBOARD_QUICK_ACTIONS,
  UNIT_CHART_COLORS,
} from "@/constants/dashboard";

describe("dashboard constants", () => {
  it("defines three hex colors for unit breakdown chart", () => {
    expect(UNIT_CHART_COLORS).toHaveLength(3);
    UNIT_CHART_COLORS.forEach((colorCode) => {
      expect(colorCode).toMatch(/^#[0-9A-F]{6}$/i);
    });
  });

  it("provides valid quick action routes and labels", () => {
    const validRoutes = Object.values(ROUTES) as string[];
    expect(DASHBOARD_QUICK_ACTIONS).toHaveLength(5);
    DASHBOARD_QUICK_ACTIONS.forEach((actionItem) => {
      expect(validRoutes).toContain(actionItem.href);
      expect(actionItem.label.length).toBeGreaterThan(0);
      expect(actionItem.iconKey.length).toBeGreaterThan(0);
    });
  });

  it("provides non-empty dashboard labels", () => {
    Object.values(DASHBOARD_LABELS).forEach((labelValue) => {
      expect(labelValue.length).toBeGreaterThan(0);
    });
  });
});
