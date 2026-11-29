"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { useRecords } from "@/contexts/RecordsContext";
import { useAuth } from "@/contexts/AuthContext";
import type { AnnouncementPriority } from "@/lib/types";
import { formatDate, getPriorityColor } from "@/lib/utils";
import { onChineseInvalid, onChineseInput } from "@/lib/form-validity";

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
  const { announcements, addAnnouncement } = useRecords();
  const { user } = useAuth();
  const [filter, setFilter] = useState<AnnouncementPriority | "全部">("全部");
  const [open, setOpen] = useState(false);

  const filtered = announcements.filter(
    (a) => filter === "全部" || a.priority === filter
  );

  return (
    <div>
      <PageHeader
        title="公告通知"
        description="發布與查看團務公告"
        action={
          <button type="button" className="btn-primary" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            發布公告
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {priorityFilters.map((p) => (
          <button
            key={p}
            type="button"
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

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            className="w-full max-w-md space-y-3 rounded-xl bg-white p-5 shadow-lg"
            onInvalid={onChineseInvalid}
            onInput={onChineseInput}
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              addAnnouncement({
                title: String(data.get("title") || "").trim(),
                content: String(data.get("content") || "").trim(),
                author: user?.name || "團部",
                priority: String(data.get("priority") || "normal") as AnnouncementPriority,
              });
              setOpen(false);
            }}
          >
            <h2 className="text-lg font-semibold text-scout-green-dark">
              發布公告
            </h2>
            <label className="block text-sm">
              <span className="font-medium">標題</span>
              <input
                name="title"
                required
                className="mt-1 w-full rounded border border-gray-200 px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium">內容</span>
              <textarea
                name="content"
                required
                rows={4}
                className="mt-1 w-full rounded border border-gray-200 px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium">優先程度</span>
              <select
                name="priority"
                className="mt-1 w-full rounded border border-gray-200 px-3 py-2"
              >
                <option value="normal">一般</option>
                <option value="important">重要</option>
                <option value="urgent">緊急</option>
              </select>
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
                發布
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
