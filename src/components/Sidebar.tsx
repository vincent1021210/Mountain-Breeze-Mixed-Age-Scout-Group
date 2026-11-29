"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Calendar,
  ClipboardCheck,
  Megaphone,
  Settings,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { useState } from "react";
import { ScoutLogo } from "./ScoutLogo";
import { GROUP_NAME } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

const navItems = [
  { href: "/", label: "儀表板", icon: LayoutDashboard },
  { href: "/members", label: "團員管理", icon: Users, adminOnly: true },
  { href: "/activities", label: "活動管理", icon: Calendar },
  {
    href: "/attendance",
    label: "出席紀錄",
    icon: ClipboardCheck,
    adminOnly: true,
  },
  { href: "/announcements", label: "公告通知", icon: Megaphone },
  {
    href: "/settings",
    label: "資料顯示和設定",
    icon: Settings,
    adminOnly: true,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();

  const visibleNav = navItems.filter((item) => !item.adminOnly || isAdmin);

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-50 rounded-lg bg-white p-2 shadow-md lg:hidden"
        aria-label="開啟選單"
      >
        <Menu className="h-5 w-5 text-scout-green" />
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <ScoutLogo size="sm" />
            <div>
              <p className="text-xs font-semibold leading-tight text-scout-green-dark">
                山風童軍團
              </p>
              <p className="text-[10px] text-gray-400">團務系統</p>
            </div>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden"
            aria-label="關閉選單"
          >
            <X className="h-5 w-5 text-gray-400" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {visibleNav.map(({ href, label, icon: Icon }) => {
            const path = (pathname || "/").replace(/\/$/, "") || "/";
            const active =
              href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-scout-green text-white shadow-sm"
                    : "text-gray-600 hover:bg-scout-cream hover:text-scout-green-dark"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-gray-100 px-3 py-4">
          {user && (
            <div className="mb-3 px-2">
              <p className="text-xs font-medium text-gray-700">{user.name}</p>
              <p className="text-[10px] text-gray-400">{user.role}</p>
            </div>
          )}
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
            登出
          </button>
          <div className="mt-3 px-2">
            <p className="text-[10px] text-gray-300">{GROUP_NAME}</p>
            <p className="text-[10px] text-gray-300">v1.0.0</p>
          </div>
        </div>
      </aside>
    </>
  );
}
