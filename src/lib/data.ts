import type {
  Member,
  Activity,
  AttendanceRecord,
  Announcement,
  DashboardStats,
} from "./types";
import membersData from "./members.generated.json";
import { ADMIN_DISPLAY_NAMES, ADMIN_ID_NUMBERS, adminDisplayName } from "./admins";

export const GROUP_NAME = "新竹市山風複式童軍團";
export const GROUP_MOTTO = "仁、義、禮、智、信";

const adminSet = new Set(
  ADMIN_ID_NUMBERS.map((id) => id.trim().toUpperCase())
);

export function stubAdminMember(idNumber: string, name?: string): Member {
  const id = idNumber.trim().toUpperCase();
  return {
    id: `admin-${id.toLowerCase()}`,
    idNumber: id,
    name: ADMIN_DISPLAY_NAMES[id] || (name || "").trim() || adminDisplayName(id),
    birthDate: "",
    gender: "",
    nationality: "",
    troop: "",
    section: "服務團",
    role: "管理員",
    patrol: "",
    phone: "",
    address: "",
    email: "",
    fatherName: "",
    fatherBirthday: "",
    fatherPhone: "",
    fatherLineId: "",
    fatherOccupation: "",
    motherName: "",
    motherBirthday: "",
    motherPhone: "",
    motherLineId: "",
    motherOccupation: "",
    specialNotes: "",
    timestamp: "",
    joinDate: "",
    badgeLevel: "",
    status: "active",
  };
}

const fromSheet = (membersData as Member[]).map((m) =>
  adminSet.has(m.idNumber.toUpperCase())
    ? { ...m, role: "管理員" as const }
    : m
);

const presentIds = new Set(fromSheet.map((m) => m.idNumber.toUpperCase()));

export const members: Member[] = [
  ...fromSheet,
  ...ADMIN_ID_NUMBERS.filter((id) => !presentIds.has(id.toUpperCase())).map(
    (id) => stubAdminMember(id)
  ),
];

export const activities: Activity[] = [];

export const attendanceRecords: AttendanceRecord[] = [];

export const announcements: Announcement[] = [];

export function getDashboardStats(
  memberList: Member[] = members,
  activityList: Activity[] = activities,
  announcementList: Announcement[] = announcements
): DashboardStats {
  const activeMembers = memberList.filter((m) => m.status === "active").length;
  const upcomingActivities = activityList.filter(
    (a) => a.status === "upcoming"
  ).length;
  const totalPresent = attendanceRecords.reduce(
    (sum, r) => sum + r.present.length,
    0
  );
  const totalExpected = attendanceRecords.reduce(
    (sum, r) => sum + r.present.length + r.absent.length + r.excused.length,
    0
  );
  const attendanceRate =
    totalExpected > 0 ? Math.round((totalPresent / totalExpected) * 100) : 0;

  return {
    totalMembers: memberList.length,
    activeMembers,
    upcomingActivities,
    attendanceRate,
    recentAnnouncements: announcementList.length,
  };
}

export function getMemberById(id: string): Member | undefined {
  return members.find((m) => m.id === id);
}

export function getMembersBySection(section: Member["section"]): Member[] {
  return members.filter((m) => m.section === section);
}
