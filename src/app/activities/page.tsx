"use client";

import { useState } from "react";
import { Plus, MapPin, Users } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { activities } from "@/lib/data";
import type { ActivityStatus } from "@/lib/types";
import {
  formatDate,
  getActivityTypeColor,
  getStatusColor,
  getStatusLabel,
} from "@/lib/utils";

const statusFilters: (ActivityStatus | "全部")[] = [
  "全部",
  "upcoming",
  "ongoing",
  "completed",
  "cancelled",
];

const statusFilterLabels: Record<string, string> = {
  全部: "全部",
  upcoming: "即將舉行",
  ongoing: "進行中",
  completed: "已完成",
  cancelled: "已取消",
};

export default function ActivitiesPage() {
  const [filter, setFilter] = useState<ActivityStatus | "全部">("全部");

  const filtered = activities.filter(
    (a) => filter === "全部" || a.status === filter
  );

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div>
      <PageHeader
        title="活動管理"
        description="規劃與管理團集會、露營、服務等活動"
        action={
          <button className="btn-primary">
            <Plus className="h-4 w-4" />
            新增活動
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {statusFilters.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              filter === s
                ? "bg-scout-green text-white"
                : "bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {statusFilterLabels[s]}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {sorted.map((activity) => (
          <article key={activity.id} className="card p-5">
            <div className="mb-3 flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-gray-800">
                  {activity.title}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {formatDate(activity.date)}
                  {activity.endDate &&
                    ` — ${formatDate(activity.endDate)}`}
                </p>
              </div>
              <Badge className={getStatusColor(activity.status)}>
                {getStatusLabel(activity.status)}
              </Badge>
            </div>

            <p className="mb-3 text-sm text-gray-600">{activity.description}</p>

            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
              <Badge className={getActivityTypeColor(activity.type)}>
                {activity.type}
              </Badge>
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {activity.location}
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-3 w-3" />
                {activity.participants}
                {activity.maxParticipants
                  ? ` / ${activity.maxParticipants}`
                  : ""}{" "}
                人
              </span>
            </div>
          </article>
        ))}
      </div>

      {sorted.length === 0 && (
        <p className="py-8 text-center text-sm text-gray-400">
          目前沒有符合條件的活動
        </p>
      )}
    </div>
  );
}
