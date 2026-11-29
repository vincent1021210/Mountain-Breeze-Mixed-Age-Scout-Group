"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Activity, Announcement } from "@/lib/types";
import {
  loadActivities,
  loadAnnouncements,
  saveActivities,
  saveAnnouncements,
} from "@/lib/local-records";

interface RecordsContextValue {
  activities: Activity[];
  announcements: Announcement[];
  addActivity: (item: Omit<Activity, "id" | "participants">) => void;
  addAnnouncement: (item: Omit<Announcement, "id" | "date">) => void;
}

const RecordsContext = createContext<RecordsContextValue | null>(null);

export function RecordsProvider({ children }: { children: ReactNode }) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    setActivities(loadActivities());
    setAnnouncements(loadAnnouncements());
  }, []);

  const addActivity = useCallback(
    (item: Omit<Activity, "id" | "participants">) => {
      const next: Activity = {
        ...item,
        id: `act-${Date.now()}`,
        participants: 0,
      };
      setActivities((prev) => {
        const list = [next, ...prev];
        saveActivities(list);
        return list;
      });
    },
    []
  );

  const addAnnouncement = useCallback(
    (item: Omit<Announcement, "id" | "date">) => {
      const next: Announcement = {
        ...item,
        id: `ann-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
      };
      setAnnouncements((prev) => {
        const list = [next, ...prev];
        saveAnnouncements(list);
        return list;
      });
    },
    []
  );

  return (
    <RecordsContext.Provider
      value={{ activities, announcements, addActivity, addAnnouncement }}
    >
      {children}
    </RecordsContext.Provider>
  );
}

export function useRecords() {
  const ctx = useContext(RecordsContext);
  if (!ctx) throw new Error("useRecords must be used within RecordsProvider");
  return ctx;
}
