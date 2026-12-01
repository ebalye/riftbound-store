export type PermissionRole = "customer" | "staff" | "admin";

export function isAdminRole(role: string | null | undefined): boolean {
  return role === "admin";
}

export function normalizePermissionRole(
  role: string | null | undefined,
): PermissionRole {
  if (role === "admin" || role === "staff") return role;
  return "customer";
}
