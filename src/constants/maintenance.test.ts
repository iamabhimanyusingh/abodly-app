import {
  INITIAL_MAINTENANCE_FORM,
  INITIAL_VENDOR_FORM,
  MAINTENANCE_CATEGORIES,
  MAINTENANCE_LABELS,
  MAINTENANCE_PRIORITIES,
} from "@/constants/maintenance";

describe("maintenance constants", () => {
  it("defines expected maintenance categories and priorities", () => {
    expect(MAINTENANCE_CATEGORIES).toEqual([
      "plumbing",
      "electrical",
      "appliance",
      "structural",
      "pest_control",
      "other",
    ]);
    expect(MAINTENANCE_PRIORITIES).toEqual(["low", "medium", "high", "urgent"]);
  });

  it("defines valid initial maintenance and vendor forms", () => {
    expect(MAINTENANCE_CATEGORIES).toContain(INITIAL_MAINTENANCE_FORM.category);
    expect(MAINTENANCE_PRIORITIES).toContain(INITIAL_MAINTENANCE_FORM.priority);
    expect(MAINTENANCE_CATEGORIES).toContain(INITIAL_VENDOR_FORM.specialty);
  });

  it("provides non-empty maintenance labels", () => {
    Object.values(MAINTENANCE_LABELS).forEach((labelValue) => {
      expect(labelValue.length).toBeGreaterThan(0);
    });
  });
});
