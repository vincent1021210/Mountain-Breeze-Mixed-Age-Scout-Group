export type MemberRole =
  | "管理員"
  | "團長"
  | "副團長"
  | "小隊長"
  | "團員"
  | "服務員";
export type MemberSection = "幼童軍" | "童軍" | "行義" | "羅浮" | "服務團";

export interface Member {
  id: string;
  idNumber: string;
  name: string;
  /** 出生年月日 YYYY-MM-DD */
  birthDate: string;
  gender: string;
  nationality: string;
  troop: string;
  section: MemberSection;
  role: MemberRole;
  patrol: string;
  phone: string;
  /** 通訊地址 */
  address: string;
  email: string;
  fatherName: string;
  fatherBirthday: string;
  fatherPhone: string;
  fatherLineId: string;
  fatherOccupation: string;
  motherName: string;
  motherBirthday: string;
  motherPhone: string;
  motherLineId: string;
  motherOccupation: string;
  /** 特殊狀況 */
  specialNotes: string;
  /** 試算表時間戳記原文 */
  timestamp: string;
  joinDate: string;
  badgeLevel: string;
  status: "active" | "inactive";
}

export type ActivityType = "團集會" | "露營" | "服務" | "訓練" | "其他";
export type ActivityStatus = "upcoming" | "ongoing" | "completed" | "cancelled";

export interface Activity {
  id: string;
  title: string;
  type: ActivityType;
  date: string;
  endDate?: string;
  location: string;
  description: string;
  status: ActivityStatus;
  participants: number;
  maxParticipants?: number;
}

export interface AttendanceRecord {
  id: string;
  activityId: string;
  activityTitle: string;
  date: string;
  present: string[];
  absent: string[];
  excused: string[];
}

export type AnnouncementPriority = "normal" | "important" | "urgent";

export interface Announcement {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string;
  priority: AnnouncementPriority;
}

export interface DashboardStats {
  totalMembers: number;
  activeMembers: number;
  upcomingActivities: number;
  attendanceRate: number;
  recentAnnouncements: number;
}
