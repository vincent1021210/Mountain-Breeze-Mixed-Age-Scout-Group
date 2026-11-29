import type { AuthUser } from "./auth-types";
import { members } from "./data";
import { getAdminIdNumbers } from "./permissions";
import { adminDisplayName } from "./admins";
import { loadLocalMembers, loadDeletedMembers } from "./settings";
import type { Member } from "./types";

export type { AuthUser };
export const AUTH_STORAGE_KEY = "scout-auth";

function findMember(idNumber: string): Member | undefined {
  const normalized = idNumber.trim().toUpperCase();
  if (loadDeletedMembers().includes(normalized)) return undefined;
  const fromBase = members.find((m) => m.idNumber === normalized);
  if (fromBase) return fromBase;
  const local = loadLocalMembers<Member>();
  return local.find((m) => m.idNumber.toUpperCase() === normalized);
}

export function authenticate(idNumber: string): AuthUser | null {
  const normalized = idNumber.trim().toUpperCase();
  const member = findMember(normalized);
  const isAdmin = getAdminIdNumbers().includes(normalized);
  if (!member && !isAdmin) return null;
  return {
    username: member?.id ?? `admin-${normalized.toLowerCase()}`,
    name: member?.name ?? adminDisplayName(normalized),
    role: isAdmin ? "管理員" : member!.role,
    idNumber: member?.idNumber ?? normalized,
  };
}

export function saveAuth(user: AuthUser): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  }
}

export function clearAuth(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}

export function loadAuth(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}
