import type { Member, MemberRole, MemberSection } from "./types";
import { MEMBERS_WEBAPP_URL } from "./members-version";

type RemoteMember = Partial<Member> & {
  school?: string;
  section?: string;
  status?: string;
};

function mapSection(raw: string): MemberSection {
  const s = (raw || "").trim();
  if (!s) return "童軍";
  if (s.includes("義務") || s.includes("服務") || s === "服務員") return "服務團";
  if (s.includes("幼童") || s.includes("稚齡")) return "幼童軍";
  if (s.includes("羅浮")) return "羅浮";
  if (s.includes("行義")) return "行義";
  if (s.includes("童軍")) return "童軍";
  return "童軍";
}

function mapRole(section: MemberSection, raw: string): MemberRole {
  const s = (raw || "").trim();
  if (section === "服務團" || s.includes("義務") || s === "服務員")
    return "服務員";
  return "團員";
}

export function hydrateRemoteMember(raw: RemoteMember, index: number): Member | null {
  const idNumber = String(raw.idNumber || "").trim().toUpperCase();
  const name = String(raw.name || "").trim();
  if (!idNumber || !name) return null;
  const section = mapSection(String(raw.section || ""));
  const status = raw.status === "inactive" ? "inactive" : "active";
  return {
    id: raw.id || `remote-${index + 1}`,
    idNumber,
    name,
    birthDate: String(raw.birthDate || ""),
    gender: String(raw.gender || ""),
    nationality: String(raw.nationality || ""),
    troop: String(raw.troop || ""),
    section,
    role: mapRole(section, String(raw.section || "")),
    patrol: String(raw.patrol || "—"),
    phone: String(raw.phone || ""),
    address: String(raw.address || ""),
    email: String(raw.email || ""),
    fatherName: String(raw.fatherName || ""),
    fatherBirthday: String(raw.fatherBirthday || ""),
    fatherPhone: String(raw.fatherPhone || ""),
    fatherLineId: String(raw.fatherLineId || ""),
    fatherOccupation: String(raw.fatherOccupation || ""),
    motherName: String(raw.motherName || ""),
    motherBirthday: String(raw.motherBirthday || ""),
    motherPhone: String(raw.motherPhone || ""),
    motherLineId: String(raw.motherLineId || ""),
    motherOccupation: String(raw.motherOccupation || ""),
    specialNotes: String(raw.specialNotes || ""),
    timestamp: String(raw.timestamp || ""),
    joinDate: String(raw.joinDate || ""),
    badgeLevel: String(raw.badgeLevel || raw.school || "—"),
    status,
  };
}

export async function fetchRemoteMembers(): Promise<Member[]> {
  const res = await fetch(`${MEMBERS_WEBAPP_URL}?action=list`, {
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`名冊載入失敗（${res.status}）`);
  const data = (await res.json()) as { ok?: boolean; members?: RemoteMember[] };
  if (!data.ok || !Array.isArray(data.members)) return [];
  return data.members
    .map((row, i) => hydrateRemoteMember(row, i))
    .filter((m): m is Member => m !== null);
}

export type RemoteAdmin = { name: string; idNumber: string };

export async function fetchRemoteAdmins(): Promise<RemoteAdmin[]> {
  const res = await fetch(`${MEMBERS_WEBAPP_URL}?action=listAdmins`, {
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`管理員名單載入失敗（${res.status}）`);
  const data = (await res.json()) as {
    ok?: boolean;
    admins?: { name?: string; idNumber?: string }[];
  };
  if (!data.ok || !Array.isArray(data.admins)) return [];
  return data.admins
    .map((row) => ({
      name: String(row.name || "").trim(),
      idNumber: String(row.idNumber || "").trim().toUpperCase(),
    }))
    .filter((row) => Boolean(row.idNumber));
}
