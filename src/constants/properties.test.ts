import {
  INITIAL_PROPERTY_FORM,
  INITIAL_UNIT_FORM,
  PROPERTY_FILTER_OPTIONS,
  PROPERTY_LABELS,
  PROPERTY_TYPES,
  UNIT_STATUSES,
} from "@/constants/properties";

describe("properties constants", () => {
  it("defines property types, filter options, and unit statuses", () => {
    expect(PROPERTY_TYPES).toEqual(["residential", "commercial", "mixed"]);
    expect(PROPERTY_FILTER_OPTIONS).toEqual([
      "all",
      "residential",
      "commercial",
      "mixed",
    ]);
    expect(UNIT_STATUSES).toEqual(["vacant", "occupied", "maintenance"]);
  });

  it("defines valid default property and unit form values", () => {
    expect(PROPERTY_TYPES).toContain(INITIAL_PROPERTY_FORM.property_type);
    expect(INITIAL_PROPERTY_FORM.country).toBe("India");
    expect(UNIT_STATUSES).toContain(INITIAL_UNIT_FORM.status);
    expect(INITIAL_UNIT_FORM.bedrooms).toBe(1);
    expect(INITIAL_UNIT_FORM.bathrooms).toBe(1);
  });

  it("provides non-empty property labels", () => {
    Object.values(PROPERTY_LABELS).forEach((labelValue) => {
      expect(labelValue.length).toBeGreaterThan(0);
    });
  });
});
