import type { AuthUser } from "./auth-types";
import { members as bundledMembers } from "./data";
import { getAdminIdNumbers } from "./permissions";
import { adminDisplayName } from "./admins";
import { loadLocalMembers, loadDeletedMembers } from "./settings";
import type { Member } from "./types";

export type { AuthUser };
export const AUTH_STORAGE_KEY = "scout-auth";

function findMember(idNumber: string, roster?: Member[]): Member | undefined {
  const normalized = idNumber.trim().toUpperCase();
  if (loadDeletedMembers().includes(normalized)) return undefined;
  const list = roster && roster.length > 0 ? roster : bundledMembers;
  const fromRoster = list.find((m) => m.idNumber.toUpperCase() === normalized);
  if (fromRoster) return fromRoster;
  const local = loadLocalMembers<Member>();
  return local.find((m) => m.idNumber.toUpperCase() === normalized);
}

export function authenticate(
  idNumber: string,
  roster?: Member[],
  adminIds?: string[],
): AuthUser | null {
  const normalized = idNumber.trim().toUpperCase();
  const admins = (adminIds && adminIds.length > 0
    ? adminIds
    : getAdminIdNumbers()
  ).map((id) => id.trim().toUpperCase());
  const isAdmin = admins.includes(normalized);
  // 登入優先以管理員名單判定，不在基本人員資訊也可登入
  if (isAdmin) {
    const member = findMember(normalized, roster);
    return {
      username: member?.id ?? `admin-${normalized.toLowerCase()}`,
      name: member?.name ?? adminDisplayName(normalized),
      role: "管理員",
      idNumber: member?.idNumber ?? normalized,
    };
  }
  const member = findMember(normalized, roster);
  if (!member) return null;
  return {
    username: member.id,
    name: member.name,
    role: member.role,
    idNumber: member.idNumber,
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
