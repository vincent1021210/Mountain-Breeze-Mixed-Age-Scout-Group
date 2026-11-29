import type { Activity, Announcement } from "./types";

const ACTIVITIES_KEY = "scout-activities";
const ANNOUNCEMENTS_KEY = "scout-announcements";

function readList<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeList<T>(key: string, list: T[]) {
  localStorage.setItem(key, JSON.stringify(list));
}

export function loadActivities(): Activity[] {
  return readList<Activity>(ACTIVITIES_KEY);
}

export function saveActivities(list: Activity[]) {
  writeList(ACTIVITIES_KEY, list);
}

export function loadAnnouncements(): Announcement[] {
  return readList<Announcement>(ANNOUNCEMENTS_KEY);
}

export function saveAnnouncements(list: Announcement[]) {
  writeList(ANNOUNCEMENTS_KEY, list);
}
