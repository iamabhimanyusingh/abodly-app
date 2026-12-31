import {
  COMMON_LABELS,
  CURRENCY_OPTIONS,
  HTTP_STATUS,
  ROUTES,
  STORAGE_KEYS,
  TOAST_DURATION_MS,
} from "@/constants/common";

describe("common constants", () => {
  it("defines expected HTTP status codes", () => {
    expect(HTTP_STATUS.OK).toBe(200);
    expect(HTTP_STATUS.CREATED).toBe(201);
    expect(HTTP_STATUS.UNAUTHORIZED).toBe(401);
    expect(HTTP_STATUS.FORBIDDEN).toBe(403);
    expect(HTTP_STATUS.NOT_FOUND).toBe(404);
    expect(HTTP_STATUS.GONE).toBe(410);
  });

  it("defines unique storage keys and valid route paths", () => {
    const keyValues = Object.values(STORAGE_KEYS);
    expect(new Set(keyValues).size).toBe(keyValues.length);

    Object.values(ROUTES).forEach((routePath) => {
      expect(routePath.startsWith("/")).toBe(true);
    });
  });

  it("provides currency options, common labels, and toast duration", () => {
    expect(CURRENCY_OPTIONS.length).toBeGreaterThanOrEqual(4);
    expect(CURRENCY_OPTIONS.some((option) => option.value === "INR")).toBe(true);
    expect(TOAST_DURATION_MS).toBeGreaterThan(0);
    Object.values(COMMON_LABELS).forEach((labelValue) => {
      expect(labelValue.length).toBeGreaterThan(0);
    });
  });
});
