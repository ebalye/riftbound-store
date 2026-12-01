import { describe, expect, test } from "bun:test";
import { isAdminRole, normalizePermissionRole } from "../roles";

describe("permission_role helpers", () => {
  test("grants admin access only when permission_role is admin", () => {
    expect(isAdminRole("admin")).toBe(true);
    expect(isAdminRole("staff")).toBe(false);
    expect(isAdminRole("customer")).toBe(false);
    expect(isAdminRole(null)).toBe(false);
    expect(isAdminRole(undefined)).toBe(false);
  });

  test("normalizes unknown roles to customer", () => {
    expect(normalizePermissionRole("admin")).toBe("admin");
    expect(normalizePermissionRole("staff")).toBe("staff");
    expect(normalizePermissionRole("other")).toBe("customer");
    expect(normalizePermissionRole(undefined)).toBe("customer");
  });
});
