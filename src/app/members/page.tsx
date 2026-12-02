"use client";

import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { AddMemberModal } from "@/components/AddMemberModal";
import { MemberDetailModal } from "@/components/MemberDetailModal";
import { useSettings } from "@/contexts/SettingsContext";
import { MEMBER_COLUMN_OPTIONS } from "@/lib/settings";
import type { Member, MemberSection } from "@/lib/types";
import {
  getSectionColor,
} from "@/lib/utils";

type MemberFilter = MemberSection | "全部" | "管理員";

const filters: MemberFilter[] = [
  "全部",
  "管理員",
  "幼童軍",
  "童軍",
  "行義",
  "羅浮",
  "服務團",
];

const columnRenderers: Record<string, (member: Member) => React.ReactNode> = {
  name: (m) => (
    <span className="font-medium text-scout-green-dark underline-offset-2 group-hover:underline">
      {m.name}
    </span>
  ),
  idNumber: (m) => (
    <span className="font-mono text-xs text-gray-600">{m.idNumber}</span>
  ),
  birthDate: (m) => m.birthDate || "—",
  gender: (m) => m.gender || "—",
  nationality: (m) => m.nationality || "—",
  troop: (m) => m.troop || "—",
  phone: (m) => m.phone || "—",
  fatherName: (m) => m.fatherName || "—",
  motherName: (m) => m.motherName || "—",
  specialNotes: (m) => (
    <span className="max-w-[12rem] truncate block" title={m.specialNotes}>
      {m.specialNotes || "—"}
    </span>
  ),
  section: (m) => (
    <Badge className={getSectionColor(m.section)}>{m.section}</Badge>
  ),
};

export default function MembersPage() {
  const {
    allMembers: members,
    settings,
    addMember,
    updateMember,
    addAdmin,
    removeAdmin,
    builtinAdmins,
    adminIds,
    deleteMember,
  } = useSettings();
  const [filter, setFilter] = useState<MemberFilter>("全部");
  const [statusFilter, setStatusFilter] = useState<"active" | "inactive">(
    "active"
  );
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const visibleCols = MEMBER_COLUMN_OPTIONS.filter((c) =>
    settings.visibleColumns.includes(c.key)
  );

  const filtered = members.filter((m) => {
    const matchStatus = m.status === statusFilter;
    const matchFilter =
      filter === "全部" ||
      (filter === "管理員" ? m.role === "管理員" : m.section === filter);
    const matchSearch =
      search === "" ||
      m.name.includes(search) ||
      m.idNumber.includes(search.toUpperCase()) ||
      m.patrol.includes(search) ||
      m.role.includes(search);
    return matchStatus && matchFilter && matchSearch;
  });

  const selectedMember = useMemo(
    () =>
      selectedId
        ? members.find((m) => m.idNumber.toUpperCase() === selectedId) ?? null
        : null,
    [members, selectedId]
  );

  function showToast(text: string) {
    setToast(text);
    window.setTimeout(() => setToast(""), 3000);
  }

  return (
    <div>
      <PageHeader
        title="團員管理"
        description="點擊團員列可查看個人訊息與管理身分權限"
        action={
          <button
            type="button"
            className="btn-primary"
            onClick={() => setAddOpen(true)}
          >
            <Plus className="h-4 w-4" />
            新增團員
          </button>
        }
      />

      {toast && (
        <div className="mb-4 rounded-lg bg-scout-green/10 px-3 py-2 text-sm text-scout-green-dark">
          {toast}
        </div>
      )}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {filters.map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                filter === s
                  ? "bg-scout-green text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <div
            role="radiogroup"
            aria-label="在團狀態"
            className="inline-flex overflow-hidden rounded-lg border border-gray-200 bg-white"
          >
            <label
              className={`cursor-pointer px-3 py-2 text-xs font-medium transition-colors ${
                statusFilter === "active"
                  ? "bg-green-600 text-white"
                  : "bg-white text-green-700 hover:bg-green-50"
              }`}
            >
              <input
                type="radio"
                name="member-status-filter"
                value="active"
                checked={statusFilter === "active"}
                onChange={() => setStatusFilter("active")}
                className="sr-only"
              />
              在團
            </label>
            <label
              className={`cursor-pointer border-l border-gray-200 px-3 py-2 text-xs font-medium transition-colors ${
                statusFilter === "inactive"
                  ? "bg-red-600 text-white"
                  : "bg-white text-red-600 hover:bg-red-50"
              }`}
            >
              <input
                type="radio"
                name="member-status-filter"
                value="inactive"
                checked={statusFilter === "inactive"}
                onChange={() => setStatusFilter("inactive")}
                className="sr-only"
              />
              不在團
            </label>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="搜尋姓名、身分證字號..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-sm focus:border-scout-green focus:outline-none focus:ring-1 focus:ring-scout-green"
            />
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-scout-cream/50 text-left text-xs text-gray-500">
                {visibleCols.map((col) => (
                  <th key={col.key} className="px-4 py-3 font-medium">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((member) => (
                <tr
                  key={member.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedId(member.idNumber.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedId(member.idNumber.toUpperCase());
                    }
                  }}
                  className="group cursor-pointer border-b border-gray-50 transition-colors hover:bg-scout-cream/50"
                >
                  {visibleCols.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-gray-600">
                      {columnRenderers[col.key]?.(member)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-400">
            找不到符合條件的團員
          </p>
        )}
      </div>

      <p className="mt-3 text-xs text-gray-400">共 {filtered.length} 位團員</p>

      <AddMemberModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={(data) => {
          const result = addMember(data);
          if (result.ok) {
            showToast(result.message);
            setFilter("全部");
            setSearch("");
          }
          return result;
        }}
      />

      <MemberDetailModal
        open={!!selectedMember}
        member={selectedMember}
        isAdmin={
          !!selectedMember &&
          adminIds.includes(selectedMember.idNumber.toUpperCase())
        }
        isBuiltinAdmin={
          !!selectedMember &&
          builtinAdmins.includes(selectedMember.idNumber.toUpperCase())
        }
        onClose={() => setSelectedId(null)}
        onSave={(idNumber, patch) => {
          const result = updateMember(idNumber, patch);
          if (result.ok) showToast(result.message);
          return result;
        }}
        onGrantAdmin={(idNumber) => {
          const result = addAdmin(idNumber);
          if (result.ok) showToast(result.message);
          return result;
        }}
        onRevokeAdmin={(idNumber) => {
          const result = removeAdmin(idNumber);
          if (result.ok) showToast(result.message);
          return result;
        }}
        onDelete={(idNumber) => {
          const result = deleteMember(idNumber);
          if (result.ok) showToast(result.message);
          return result;
        }}
      />
    </div>
  );
}
