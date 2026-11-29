import type { AuthUser } from "./auth-types";
import { ADMIN_ID_NUMBERS } from "./admins";
import { loadExtraAdmins } from "./settings";

export const ADMIN_ONLY_PATHS = [
  "/members",
  "/attendance",
  "/settings",
] as const;

export function getAdminIdNumbers(): string[] {
  const base = ADMIN_ID_NUMBERS.map((id) => id.toUpperCase());
  const extra = loadExtraAdmins();
  return [...new Set([...base, ...extra])];
}

export function isAdminUser(user: AuthUser | null | undefined): boolean {
  if (!user) return false;
  if (user.role === "管理員") return true;
  return getAdminIdNumbers().includes(user.idNumber.toUpperCase());
}

export function isAdminOnlyPath(pathname: string): boolean {
  return ADMIN_ONLY_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
}
