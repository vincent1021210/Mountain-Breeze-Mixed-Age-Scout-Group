"use client";

import { useMemo, useState } from "react";
import {
  Columns3,
  Shield,
  Database,
  RotateCcw,
  UserPlus,
  Trash2,
  Check,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { useSettings } from "@/contexts/SettingsContext";
import { members as allMembers, GROUP_NAME } from "@/lib/data";
import { MEMBER_COLUMN_OPTIONS } from "@/lib/settings";
import { getRoleColor, getSectionColor } from "@/lib/utils";

export default function SettingsPage() {
  const {
    settings,
    adminIds,
    builtinAdmins,
    members,
    setColumnVisible,
    setShowInactive,
    addAdmin,
    removeAdmin,
    resetDisplaySettings,
  } = useSettings();

  const [adminInput, setAdminInput] = useState("");
  const [message, setMessage] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const adminMembers = useMemo(
    () => members.filter((m) => m.role === "管理員"),
    [members]
  );

  const stats = useMemo(() => {
    const bySection = members.reduce<Record<string, number>>((acc, m) => {
      acc[m.section] = (acc[m.section] || 0) + 1;
      return acc;
    }, {});
    return {
      total: members.length,
      active: members.filter((m) => m.status === "active").length,
      admins: adminMembers.length,
      bySection,
    };
  }, [members, adminMembers]);

  function handleAddAdmin(e: React.FormEvent) {
    e.preventDefault();
    const result = addAdmin(adminInput);
    setMessage({ type: result.ok ? "ok" : "err", text: result.message });
    if (result.ok) setAdminInput("");
  }

  return (
    <div>
      <PageHeader
        title="資料顯示和設定"
        description="調整團員列表顯示欄位，並管理管理員身分"
      />

      <div className="space-y-6">
        {/* 資料顯示 */}
        <section className="card p-5">
          <div className="mb-4 flex items-start gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-scout-green/10 text-scout-green">
              <Columns3 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-semibold text-scout-green-dark">
                資料顯示
              </h2>
              <p className="mt-0.5 text-sm text-gray-500">
                設定「團員管理」表格要顯示的欄位
              </p>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {MEMBER_COLUMN_OPTIONS.map((col) => {
              const checked = settings.visibleColumns.includes(col.key);
              return (
                <label
                  key={col.key}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors ${
                    checked
                      ? "border-scout-green/40 bg-scout-green/5"
                      : "border-gray-100 bg-white"
                  } ${col.locked ? "opacity-80" : ""}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={col.locked}
                    onChange={(e) =>
                      setColumnVisible(col.key, e.target.checked)
                    }
                    className="h-4 w-4 rounded border-gray-300 text-scout-green focus:ring-scout-green"
                  />
                  <span className="text-gray-700">
                    {col.label}
                    {col.locked && (
                      <span className="ml-1 text-xs text-gray-400">
                        （必顯）
                      </span>
                    )}
                  </span>
                </label>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={settings.showInactive}
                onChange={(e) => setShowInactive(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-scout-green focus:ring-scout-green"
              />
              顯示不在團團員
            </label>
            <button
              type="button"
              onClick={resetDisplaySettings}
              className="btn-secondary"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              重設顯示設定
            </button>
          </div>
        </section>

        {/* 管理員設定 */}
        <section className="card p-5">
          <div className="mb-4 flex items-start gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-700">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-semibold text-scout-green-dark">
                管理員設定
              </h2>
              <p className="mt-0.5 text-sm text-gray-500">
                管理員可使用團員管理、出席紀錄與本設定頁
              </p>
            </div>
          </div>

          <form
            onSubmit={handleAddAdmin}
            className="mb-4 flex flex-col gap-2 sm:flex-row"
          >
            <input
              type="text"
              value={adminInput}
              onChange={(e) => setAdminInput(e.target.value.toUpperCase())}
              placeholder="輸入團員身分證字號"
              className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-scout-green focus:outline-none focus:ring-1 focus:ring-scout-green"
            />
            <button type="submit" className="btn-primary justify-center">
              <UserPlus className="h-4 w-4" />
              新增管理員
            </button>
          </form>

          {message && (
            <p
              className={`mb-4 flex items-center gap-1.5 text-sm ${
                message.type === "ok" ? "text-scout-green" : "text-red-600"
              }`}
            >
              {message.type === "ok" && <Check className="h-4 w-4" />}
              {message.text}
            </p>
          )}

          <div className="space-y-2">
            {adminMembers.map((admin) => {
              const id = admin.idNumber.toUpperCase();
              const isBuiltin = builtinAdmins.includes(id);
              return (
                <div
                  key={admin.id}
                  className="flex items-center justify-between rounded-lg border border-gray-100 bg-scout-cream/30 px-3 py-2.5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-gray-800">
                      {admin.name}
                    </span>
                    <span className="font-mono text-xs text-gray-500">
                      {admin.idNumber}
                    </span>
                    <Badge className={getRoleColor("管理員")}>管理員</Badge>
                    <Badge className={getSectionColor(admin.section)}>
                      {admin.section}
                    </Badge>
                    {isBuiltin && (
                      <span className="text-[10px] text-gray-400">系統預設</span>
                    )}
                  </div>
                  {!isBuiltin && (
                    <button
                      type="button"
                      onClick={() => removeAdmin(id)}
                      className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      aria-label={`移除 ${admin.name} 管理員身分`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              );
            })}
            {adminMembers.length === 0 && (
              <p className="text-sm text-gray-400">目前沒有管理員</p>
            )}
          </div>
        </section>

        {/* 資料概況 */}
        <section className="card p-5">
          <div className="mb-4 flex items-start gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
              <Database className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-semibold text-scout-green-dark">資料概況</h2>
              <p className="mt-0.5 text-sm text-gray-500">
                {GROUP_NAME} 目前名冊統計
              </p>
            </div>
          </div>

          <div className="mb-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg bg-scout-cream/50 px-4 py-3">
              <p className="text-xs text-gray-500">名冊總人數</p>
              <p className="mt-1 text-2xl font-bold text-scout-green-dark">
                {allMembers.length}
              </p>
            </div>
            <div className="rounded-lg bg-scout-cream/50 px-4 py-3">
              <p className="text-xs text-gray-500">顯示中（依設定）</p>
              <p className="mt-1 text-2xl font-bold text-scout-green-dark">
                {stats.total}
              </p>
            </div>
            <div className="rounded-lg bg-scout-cream/50 px-4 py-3">
              <p className="text-xs text-gray-500">管理員人數</p>
              <p className="mt-1 text-2xl font-bold text-scout-green-dark">
                {stats.admins}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.entries(stats.bySection).map(([section, count]) => (
              <Badge key={section} className={getSectionColor(section)}>
                {section} {count}
              </Badge>
            ))}
          </div>

          <p className="mt-4 text-xs text-gray-400">
            名冊來源：Google 試算表「工作表1」＋「較舊資料」（以工作表1為主）。
            更新資料請在專案目錄執行{" "}
            <code className="rounded bg-gray-100 px-1">npm run import:members</code>
            。
          </p>
        </section>
      </div>
    </div>
  );
}
