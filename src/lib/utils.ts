import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("zh-TW", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });
}

export function formatShortDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("zh-TW", {
    month: "numeric",
    day: "numeric",
  });
}

export function getSectionColor(section: string): string {
  const colors: Record<string, string> = {
    幼童軍: "bg-yellow-100 text-yellow-800",
    童軍: "bg-scout-green/15 text-scout-green-dark",
    行義: "bg-scout-blue/15 text-scout-blue",
    羅浮: "bg-purple-100 text-purple-800",
    服務團: "bg-gray-100 text-gray-800",
  };
  return colors[section] ?? "bg-gray-100 text-gray-800";
}

export function getRoleColor(role: string): string {
  const colors: Record<string, string> = {
    管理員: "bg-scout-red/15 text-scout-red",
    團長: "bg-scout-green/15 text-scout-green-dark",
    副團長: "bg-green-100 text-green-800",
    小隊長: "bg-blue-100 text-blue-800",
    團員: "bg-gray-100 text-gray-700",
    服務員: "bg-orange-100 text-orange-800",
  };
  return colors[role] ?? "bg-gray-100 text-gray-700";
}

export function getActivityTypeColor(type: string): string {
  const colors: Record<string, string> = {
    團集會: "bg-scout-green/10 text-scout-green",
    露營: "bg-orange-100 text-orange-800",
    服務: "bg-blue-100 text-blue-800",
    訓練: "bg-purple-100 text-purple-800",
    其他: "bg-gray-100 text-gray-800",
  };
  return colors[type] ?? "bg-gray-100 text-gray-800";
}

export function getPriorityColor(priority: string): string {
  const colors: Record<string, string> = {
    normal: "border-l-gray-300",
    important: "border-l-scout-blue",
    urgent: "border-l-red-500",
  };
  return colors[priority] ?? "border-l-gray-300";
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    upcoming: "即將舉行",
    ongoing: "進行中",
    completed: "已完成",
    cancelled: "已取消",
    active: "在團",
    inactive: "不在團",
  };
  return labels[status] ?? status;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    upcoming: "bg-blue-100 text-blue-700",
    ongoing: "bg-green-100 text-green-700",
    completed: "bg-gray-100 text-gray-600",
    cancelled: "bg-red-100 text-red-700",
    active: "bg-green-100 text-green-700",
    inactive: "bg-gray-100 text-gray-500",
  };
  return colors[status] ?? "bg-gray-100 text-gray-600";
}
