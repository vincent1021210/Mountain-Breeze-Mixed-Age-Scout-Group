"use client";

import Link from "next/link";
import {
  Users,
  Calendar,
  ClipboardCheck,
  Megaphone,
  ArrowRight,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { Badge } from "@/components/Badge";
import { ScoutLogo } from "@/components/ScoutLogo";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/contexts/SettingsContext";
import { useRecords } from "@/contexts/RecordsContext";
import { getDashboardStats } from "@/lib/data";
import {
  formatDate,
  formatShortDate,
  getActivityTypeColor,
  getPriorityColor,
} from "@/lib/utils";

export default function DashboardPage() {
  const { isAdmin } = useAuth();
  const { members } = useSettings();
  const { activities, announcements } = useRecords();
  const stats = getDashboardStats(members, activities, announcements);
  const upcoming = activities
    .filter((a) => a.status === "upcoming")
    .slice(0, 3);
  const recentAnnouncements = announcements.slice(0, 3);

  return (
    <div>
      <div className="mb-8 flex items-center gap-4">
        <ScoutLogo size="md" />
        <PageHeader title="儀表板" description="團務概況總覽" />
      </div>

      <div
        className={`mb-8 grid gap-4 sm:grid-cols-2 ${
          isAdmin ? "lg:grid-cols-4" : "lg:grid-cols-2"
        }`}
      >
        {isAdmin && (
          <StatCard
            label="在團團員"
            value={stats.activeMembers}
            trend={`共 ${stats.totalMembers} 人`}
            color="green"
            icon={<Users className="h-5 w-5" />}
          />
        )}
        <StatCard
          label="即將舉行活動"
          value={stats.upcomingActivities}
          color="blue"
          icon={<Calendar className="h-5 w-5" />}
        />
        {isAdmin && (
          <StatCard
            label="出席率"
            value={`${stats.attendanceRate}%`}
            color="orange"
            icon={<ClipboardCheck className="h-5 w-5" />}
          />
        )}
        <StatCard
          label="公告數"
          value={stats.recentAnnouncements}
          color="purple"
          icon={<Megaphone className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-scout-green-dark">近期活動</h2>
            <Link
              href="/activities"
              className="flex items-center gap-1 text-xs text-scout-green hover:underline"
            >
              查看全部 <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {upcoming.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start justify-between rounded-lg border border-gray-50 bg-scout-cream/50 p-3"
              >
                <div>
                  <p className="font-medium text-gray-800">{activity.title}</p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {formatDate(activity.date)} · {activity.location}
                  </p>
                </div>
                <Badge className={getActivityTypeColor(activity.type)}>
                  {activity.type}
                </Badge>
              </div>
            ))}
            {upcoming.length === 0 && (
              <p className="text-sm text-gray-400">目前沒有即將舉行的活動</p>
            )}
          </div>
        </section>

        <section className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-scout-green-dark">最新公告</h2>
            <Link
              href="/announcements"
              className="flex items-center gap-1 text-xs text-scout-green hover:underline"
            >
              查看全部 <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentAnnouncements.length === 0 && (
              <p className="text-sm text-gray-400">目前沒有公告</p>
            )}
            {recentAnnouncements.map((ann) => (
              <div
                key={ann.id}
                className={`border-l-4 pl-3 ${getPriorityColor(ann.priority)}`}
              >
                <p className="font-medium text-gray-800">{ann.title}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-gray-500">
                  {ann.content}
                </p>
                <p className="mt-1 text-[10px] text-gray-400">
                  {ann.author} · {formatShortDate(ann.date)}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {isAdmin && (
        <section className="card mt-6 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-scout-green-dark">團員概況</h2>
            <Link
              href="/members"
              className="flex items-center gap-1 text-xs text-scout-green hover:underline"
            >
              查看全部 <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs text-gray-400">
                  <th className="pb-2 pr-4 font-medium">中文姓名</th>
                  <th className="pb-2 pr-4 font-medium">童軍級別</th>
                  <th className="pb-2 pr-4 font-medium">電話</th>
                  <th className="pb-2 pr-4 font-medium">父親姓名</th>
                  <th className="pb-2 font-medium">母親姓名</th>
                </tr>
              </thead>
              <tbody>
                {members.slice(0, 5).map((member) => (
                  <tr
                    key={member.id}
                    className="border-b border-gray-50 last:border-0"
                  >
                    <td className="py-2.5 pr-4 font-medium">{member.name}</td>
                    <td className="py-2.5 pr-4 text-gray-600">
                      {member.section}
                    </td>
                    <td className="py-2.5 pr-4 text-gray-600">
                      {member.phone || "—"}
                    </td>
                    <td className="py-2.5 pr-4 text-gray-600">
                      {member.fatherName || "—"}
                    </td>
                    <td className="py-2.5 text-gray-600">
                      {member.motherName || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
