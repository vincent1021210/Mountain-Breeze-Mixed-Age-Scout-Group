"use client";

import { useState } from "react";
import { Plus, MapPin, Users } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { useRecords } from "@/contexts/RecordsContext";
import type { ActivityStatus, ActivityType } from "@/lib/types";
import {
  formatDate,
  getActivityTypeColor,
  getStatusColor,
  getStatusLabel,
} from "@/lib/utils";
import { onChineseInvalid, onChineseInput } from "@/lib/form-validity";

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

const types: ActivityType[] = ["團集會", "露營", "服務", "訓練", "其他"];

export default function ActivitiesPage() {
  const { activities, addActivity } = useRecords();
  const [filter, setFilter] = useState<ActivityStatus | "全部">("全部");
  const [open, setOpen] = useState(false);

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
          <button type="button" className="btn-primary" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            新增活動
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {statusFilters.map((s) => (
          <button
            key={s}
            type="button"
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
                  {activity.endDate && ` — ${formatDate(activity.endDate)}`}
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

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            className="w-full max-w-md space-y-3 rounded-xl bg-white p-5 shadow-lg"
            onInvalid={onChineseInvalid}
            onInput={onChineseInput}
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              addActivity({
                title: String(data.get("title") || "").trim(),
                type: String(data.get("type") || "團集會") as ActivityType,
                date: String(data.get("date") || ""),
                location: String(data.get("location") || "").trim(),
                description: String(data.get("description") || "").trim(),
                status: "upcoming",
              });
              setOpen(false);
            }}
          >
            <h2 className="text-lg font-semibold text-scout-green-dark">
              新增活動
            </h2>
            <label className="block text-sm">
              <span className="font-medium">活動名稱</span>
              <input
                name="title"
                required
                className="mt-1 w-full rounded border border-gray-200 px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium">類型</span>
              <select
                name="type"
                className="mt-1 w-full rounded border border-gray-200 px-3 py-2"
              >
                {types.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="font-medium">日期</span>
              <input
                name="date"
                type="date"
                required
                className="mt-1 w-full rounded border border-gray-200 px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium">地點</span>
              <input
                name="location"
                required
                className="mt-1 w-full rounded border border-gray-200 px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium">說明</span>
              <textarea
                name="description"
                rows={3}
                className="mt-1 w-full rounded border border-gray-200 px-3 py-2"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                className="rounded-lg border px-4 py-2 text-sm"
                onClick={() => setOpen(false)}
              >
                取消
              </button>
              <button type="submit" className="btn-primary">
                儲存
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
