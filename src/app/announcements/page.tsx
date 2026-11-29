"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { announcements } from "@/lib/data";
import type { AnnouncementPriority } from "@/lib/types";
import { formatDate, getPriorityColor } from "@/lib/utils";

const priorityFilters: (AnnouncementPriority | "全部")[] = [
  "全部",
  "normal",
  "important",
  "urgent",
];

const priorityLabels: Record<string, string> = {
  全部: "全部",
  normal: "一般",
  important: "重要",
  urgent: "緊急",
};

const priorityBadge: Record<string, string> = {
  normal: "bg-gray-100 text-gray-600",
  important: "bg-blue-100 text-blue-700",
  urgent: "bg-red-100 text-red-700",
};

export default function AnnouncementsPage() {
  const [filter, setFilter] = useState<AnnouncementPriority | "全部">("全部");

  const filtered = announcements.filter(
    (a) => filter === "全部" || a.priority === filter
  );

  return (
    <div>
      <PageHeader
        title="公告通知"
        description="發布與查看團務公告"
        action={
          <button className="btn-primary">
            <Plus className="h-4 w-4" />
            發布公告
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {priorityFilters.map((p) => (
          <button
            key={p}
            onClick={() => setFilter(p)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              filter === p
                ? "bg-scout-green text-white"
                : "bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {priorityLabels[p]}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((ann) => (
          <article
            key={ann.id}
            className={`card border-l-4 p-5 ${getPriorityColor(ann.priority)}`}
          >
            <div className="mb-2 flex items-start justify-between gap-3">
              <h3 className="font-semibold text-gray-800">{ann.title}</h3>
              <Badge className={priorityBadge[ann.priority]}>
                {priorityLabels[ann.priority]}
              </Badge>
            </div>
            <p className="mb-3 text-sm leading-relaxed text-gray-600">
              {ann.content}
            </p>
            <p className="text-xs text-gray-400">
              {ann.author} · {formatDate(ann.date)}
            </p>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="py-8 text-center text-sm text-gray-400">
          目前沒有符合條件的公告
        </p>
      )}
    </div>
  );
}
