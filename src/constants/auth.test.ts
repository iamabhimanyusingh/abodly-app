import { AUTH_LABELS, MIN_PASSWORD_LENGTH, ROLE_LABELS } from "@/constants/auth";

describe("auth constants", () => {
  it("defines minimum password length", () => {
    expect(MIN_PASSWORD_LENGTH).toBe(8);
  });

  it("maps every role to a display label", () => {
    expect(ROLE_LABELS).toEqual({
      owner: "Owner",
      admin: "Admin",
      staff: "Staff",
      tenant: "Tenant",
    });
  });

  it("provides non-empty authentication labels", () => {
    Object.values(AUTH_LABELS).forEach((labelValue) => {
      expect(typeof labelValue).toBe("string");
      expect(labelValue.length).toBeGreaterThan(0);
    });
  });
});
