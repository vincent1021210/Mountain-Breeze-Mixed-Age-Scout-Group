import type {
  Member,
  Activity,
  AttendanceRecord,
  Announcement,
  DashboardStats,
} from "./types";
import membersData from "./members.generated.json";
import { ADMIN_ID_NUMBERS } from "./admins";

export const GROUP_NAME = "新竹市山嵐複式童軍團";
export const GROUP_MOTTO = "仁、義、禮、智、信";

const adminSet = new Set(
  ADMIN_ID_NUMBERS.map((id) => id.trim().toUpperCase())
);

export const members: Member[] = (membersData as Member[]).map((m) =>
  adminSet.has(m.idNumber.toUpperCase())
    ? { ...m, role: "管理員" as const }
    : m
);

export const activities: Activity[] = [];

export const attendanceRecords: AttendanceRecord[] = [];

export const announcements: Announcement[] = [];

export function getDashboardStats(): DashboardStats {
  const activeMembers = members.filter((m) => m.status === "active").length;
  const upcomingActivities = activities.filter(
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
    totalMembers: members.length,
    activeMembers,
    upcomingActivities,
    attendanceRate,
    recentAnnouncements: announcements.length,
  };
}

export function getMemberById(id: string): Member | undefined {
  return members.find((m) => m.id === id);
}

export function getMembersBySection(section: Member["section"]): Member[] {
  return members.filter((m) => m.section === section);
}
