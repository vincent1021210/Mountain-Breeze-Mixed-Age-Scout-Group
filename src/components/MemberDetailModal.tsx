"use client";

import { useEffect, useId, useState } from "react";
import {
  X,
  User,
  Shield,
  ShieldOff,
  Phone,
  Calendar,
  Award,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";
import { Badge } from "@/components/Badge";
import type { Member, MemberSection } from "@/lib/types";
import {
  getSectionColor,
  getRoleColor,
  getStatusColor,
  getStatusLabel,
} from "@/lib/utils";
import { onChineseInvalid, onChineseInput } from "@/lib/form-validity";

const SECTIONS: MemberSection[] = [
  "幼童軍",
  "童軍",
  "行義",
  "羅浮",
  "服務團",
];

interface MemberDetailModalProps {
  member: Member | null;
  open: boolean;
  isBuiltinAdmin: boolean;
  isAdmin: boolean;
  onClose: () => void;
  onSave: (
    idNumber: string,
    patch: Partial<Member>
  ) => { ok: boolean; message: string };
  onGrantAdmin: (idNumber: string) => { ok: boolean; message: string };
  onRevokeAdmin: (idNumber: string) => { ok: boolean; message: string };
  onDelete: (idNumber: string) => { ok: boolean; message: string };
}

export function MemberDetailModal({
  member,
  open,
  isBuiltinAdmin,
  isAdmin,
  onClose,
  onSave,
  onGrantAdmin,
  onRevokeAdmin,
  onDelete,
}: MemberDetailModalProps) {
  const titleId = useId();
  const [tab, setTab] = useState<"info" | "permission">("info");
  const [form, setForm] = useState<Member | null>(null);
  const [message, setMessage] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && member) {
      setForm({
        ...member,
        address: member.address ?? "",
        fatherBirthday: member.fatherBirthday ?? "",
        fatherPhone: member.fatherPhone ?? "",
        fatherLineId: member.fatherLineId ?? "",
        fatherOccupation: member.fatherOccupation ?? "",
        motherBirthday: member.motherBirthday ?? "",
        motherPhone: member.motherPhone ?? "",
        motherLineId: member.motherLineId ?? "",
        motherOccupation: member.motherOccupation ?? "",
        timestamp: member.timestamp ?? "",
        birthDate: member.birthDate ?? "",
        gender: member.gender ?? "",
        nationality: member.nationality ?? "",
        troop: member.troop ?? "",
        fatherName: member.fatherName ?? "",
        motherName: member.motherName ?? "",
        specialNotes: member.specialNotes ?? "",
      });
      setTab("info");
      setMessage(null);
      setSaving(false);
    }
  }, [open, member]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !member || !form) return null;

  function update<K extends keyof Member>(key: K, value: Member[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  function handleSaveInfo(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    const result = onSave(member!.idNumber, {
      name: form.name.trim(),
      birthDate: form.birthDate,
      gender: form.gender.trim(),
      nationality: form.nationality.trim(),
      troop: form.troop.trim(),
      section: form.section,
      role: isAdmin ? form.role : form.role === "管理員" ? form.role : form.role,
      patrol: form.patrol.trim() || "—",
      phone: form.phone.trim(),
      address: form.address.trim(),
      email: form.email.trim(),
      fatherName: form.fatherName.trim(),
      fatherBirthday: form.fatherBirthday,
      fatherPhone: form.fatherPhone.trim(),
      fatherLineId: form.fatherLineId.trim(),
      fatherOccupation: form.fatherOccupation.trim(),
      motherName: form.motherName.trim(),
      motherBirthday: form.motherBirthday,
      motherPhone: form.motherPhone.trim(),
      motherLineId: form.motherLineId.trim(),
      motherOccupation: form.motherOccupation.trim(),
      specialNotes: form.specialNotes.trim(),
      timestamp: form.timestamp,
      joinDate: form.joinDate,
      badgeLevel: form.badgeLevel.trim() || "—",
      status: form.status,
    });
    setMessage({ type: result.ok ? "ok" : "err", text: result.message });
    setSaving(false);
  }

  function handleToggleAdmin() {
    const id = member!.idNumber;
    const result = isAdmin ? onRevokeAdmin(id) : onGrantAdmin(id);
    setMessage({ type: result.ok ? "ok" : "err", text: result.message });
  }

  function handleToggleActiveStatus() {
    if (!form) return;
    const nextStatus = form.status === "active" ? "inactive" : "active";
    const result = onSave(member!.idNumber, { status: nextStatus });
    if (result.ok) {
      setForm((prev) => (prev ? { ...prev, status: nextStatus } : prev));
    }
    setMessage({
      type: result.ok ? "ok" : "err",
      text: result.ok
        ? `已設為${nextStatus === "active" ? "在團" : "不在團"}`
        : result.message,
    });
  }

  function handleDelete() {
    const name = member!.name;
    // #region agent log
    fetch("http://127.0.0.1:7660/ingest/c4f2e1d3-3388-48c9-9a2c-6e709de12fb0", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Debug-Session-Id": "59d6d6",
      },
      body: JSON.stringify({
        sessionId: "59d6d6",
        runId: "pre-fix",
        hypothesisId: "A",
        location: "MemberDetailModal.tsx:handleDelete",
        message: "delete clicked, about to show first confirm",
        data: { hasConfirm: typeof window.confirm === "function" },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion
    const t0 = Date.now();
    const first = window.confirm(
      `確定要刪除團員「${name}」嗎？\n刪除後將從名冊移除，且無法登入系統。`
    );
    // #region agent log
    fetch("http://127.0.0.1:7660/ingest/c4f2e1d3-3388-48c9-9a2c-6e709de12fb0", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Debug-Session-Id": "59d6d6",
      },
      body: JSON.stringify({
        sessionId: "59d6d6",
        runId: "pre-fix",
        hypothesisId: "B",
        location: "MemberDetailModal.tsx:firstConfirm",
        message: "first confirm returned",
        data: { first, elapsedMs: Date.now() - t0 },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion
    if (!first) return;

    const t1 = Date.now();
    const second = window.confirm(
      `再次確認：真的要永久刪除「${name}」嗎？\n此操作無法復原。`
    );
    // #region agent log
    fetch("http://127.0.0.1:7660/ingest/c4f2e1d3-3388-48c9-9a2c-6e709de12fb0", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Debug-Session-Id": "59d6d6",
      },
      body: JSON.stringify({
        sessionId: "59d6d6",
        runId: "pre-fix",
        hypothesisId: "C",
        location: "MemberDetailModal.tsx:secondConfirm",
        message: "second confirm returned",
        data: { second, elapsedMs: Date.now() - t1 },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion
    if (!second) return;

    const result = onDelete(member!.idNumber);
    // #region agent log
    fetch("http://127.0.0.1:7660/ingest/c4f2e1d3-3388-48c9-9a2c-6e709de12fb0", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Debug-Session-Id": "59d6d6",
      },
      body: JSON.stringify({
        sessionId: "59d6d6",
        runId: "pre-fix",
        hypothesisId: "D",
        location: "MemberDetailModal.tsx:onDelete",
        message: "delete executed",
        data: { ok: result.ok },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion
    if (result.ok) {
      onClose();
    } else {
      setMessage({ type: "err", text: result.message });
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="關閉"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-xl border border-outline-variant/30 bg-white shadow-xl sm:max-w-lg sm:rounded-xl"
      >
        <div className="flex items-start justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2
              id={titleId}
              className="text-lg font-semibold text-scout-green-dark"
            >
              {member.name}
            </h2>
            <p className="mt-0.5 text-[10px] tracking-wide text-gray-300">
              {member.idNumber}
              {member.timestamp ? ` · ${member.timestamp}` : ""}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge className={getSectionColor(member.section)}>
                {member.section}
              </Badge>
              <Badge className={getRoleColor(member.role)}>{member.role}</Badge>
              <Badge className={getStatusColor(form.status)}>
                {getStatusLabel(form.status)}
              </Badge>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-50 hover:text-gray-600"
            aria-label="關閉視窗"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex border-b border-gray-100 px-5">
          <TabButton
            active={tab === "info"}
            onClick={() => setTab("info")}
            icon={<User className="h-3.5 w-3.5" />}
            label="個人訊息"
          />
          <TabButton
            active={tab === "permission"}
            onClick={() => setTab("permission")}
            icon={<Shield className="h-3.5 w-3.5" />}
            label="身分權限管理"
          />
        </div>

        <div className="overflow-y-auto px-5 py-5">
          {message && (
            <p
              className={`mb-4 rounded-lg px-3 py-2 text-sm ${
                message.type === "ok"
                  ? "bg-scout-green/10 text-scout-green-dark"
                  : "bg-red-50 text-red-600"
              }`}
            >
              {message.text}
            </p>
          )}

          {tab === "info" && (
            <form
              onSubmit={handleSaveInfo}
              onInvalid={onChineseInvalid}
              onInput={onChineseInput}
              className="space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="中文姓名">
                  <input
                    className="input-field"
                    value={form.name}
                    onChange={(e) => update("name", e.target.value)}
                    required
                  />
                </Field>
                <Field label="出生年月日">
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                    <input
                      type="date"
                      className="input-field pl-9"
                      value={form.birthDate}
                      onChange={(e) => update("birthDate", e.target.value)}
                    />
                  </div>
                </Field>
                <Field label="性別">
                  <select
                    className="input-field"
                    value={form.gender}
                    onChange={(e) => update("gender", e.target.value)}
                  >
                    <option value="">未填</option>
                    <option value="男">男</option>
                    <option value="女">女</option>
                  </select>
                </Field>
                <Field label="國籍">
                  <input
                    className="input-field"
                    value={form.nationality}
                    onChange={(e) => update("nationality", e.target.value)}
                    placeholder="台灣"
                  />
                </Field>
                <Field label="團次">
                  <input
                    className="input-field"
                    value={form.troop}
                    onChange={(e) => update("troop", e.target.value)}
                    placeholder="55"
                  />
                </Field>
                <Field label="電話">
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                    <input
                      className="input-field pl-9"
                      value={form.phone}
                      onChange={(e) => update("phone", e.target.value)}
                    />
                  </div>
                </Field>
                <Field label="童軍級別">
                  <select
                    className="input-field"
                    value={form.section}
                    onChange={(e) =>
                      update("section", e.target.value as MemberSection)
                    }
                  >
                    {SECTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="通訊地址">
                  <input
                    className="input-field"
                    value={form.address}
                    onChange={(e) => update("address", e.target.value)}
                  />
                </Field>
                <Field label="E-mail">
                  <input
                    type="email"
                    className="input-field"
                    value={form.email}
                    onChange={(e) => update("email", e.target.value)}
                  />
                </Field>
                <Field label="父親姓名">
                  <input
                    className="input-field"
                    value={form.fatherName}
                    onChange={(e) => update("fatherName", e.target.value)}
                  />
                </Field>
                <Field label="父親生日">
                  <input
                    type="date"
                    className="input-field"
                    value={form.fatherBirthday}
                    onChange={(e) => update("fatherBirthday", e.target.value)}
                  />
                </Field>
                <Field label="父親手機">
                  <input
                    className="input-field"
                    value={form.fatherPhone}
                    onChange={(e) => update("fatherPhone", e.target.value)}
                    inputMode="tel"
                  />
                </Field>
                <Field label="父親 LINE_ID">
                  <input
                    className="input-field"
                    value={form.fatherLineId}
                    onChange={(e) => update("fatherLineId", e.target.value)}
                  />
                </Field>
                <Field label="母親姓名">
                  <input
                    className="input-field"
                    value={form.motherName}
                    onChange={(e) => update("motherName", e.target.value)}
                  />
                </Field>
                <Field label="母親生日">
                  <input
                    type="date"
                    className="input-field"
                    value={form.motherBirthday}
                    onChange={(e) => update("motherBirthday", e.target.value)}
                  />
                </Field>
                <Field label="母親手機">
                  <input
                    className="input-field"
                    value={form.motherPhone}
                    onChange={(e) => update("motherPhone", e.target.value)}
                    inputMode="tel"
                  />
                </Field>
                <Field label="母親 LINE_ID">
                  <input
                    className="input-field"
                    value={form.motherLineId}
                    onChange={(e) => update("motherLineId", e.target.value)}
                  />
                </Field>
                <Field label="特殊狀況">
                  <input
                    className="input-field"
                    value={form.specialNotes}
                    onChange={(e) => update("specialNotes", e.target.value)}
                    placeholder="過敏、特殊需求等"
                  />
                </Field>
                <Field label="父親職業">
                  <input
                    className="input-field"
                    value={form.fatherOccupation}
                    onChange={(e) => update("fatherOccupation", e.target.value)}
                  />
                </Field>
                <Field label="母親職業">
                  <input
                    className="input-field"
                    value={form.motherOccupation}
                    onChange={(e) => update("motherOccupation", e.target.value)}
                  />
                </Field>
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                <button type="button" onClick={onClose} className="btn-secondary">
                  關閉
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary disabled:opacity-60"
                >
                  {saving ? "儲存中..." : "儲存個人訊息"}
                </button>
              </div>
            </form>
          )}

          {tab === "permission" && (
            <div className="space-y-5">
              <div className="rounded-lg border border-gray-100 bg-scout-cream/40 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-scout-green-dark">
                  <Award className="h-4 w-4" />
                  目前身分
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge className={getRoleColor(member.role)}>
                    {member.role}
                  </Badge>
                  <Badge className={getSectionColor(member.section)}>
                    {member.section}
                  </Badge>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-gray-500">
                  管理員可使用「團員管理」「出席紀錄」「資料顯示和設定」。
                  一般團員僅能使用儀表板、活動與公告。
                </p>
              </div>

              <div className="rounded-lg border border-gray-100 p-4">
                <h3 className="mb-3 text-sm font-semibold text-gray-800">
                  在團狀態
                </h3>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-gray-700">目前狀態</p>
                    <p className="mt-0.5 text-xs text-gray-400">
                      {form.status === "active"
                        ? "此團員顯示為在團"
                        : "此團員顯示為不在團"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleActiveStatus}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                      form.status === "active"
                        ? "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                        : "bg-scout-green text-white hover:bg-scout-green-dark"
                    }`}
                  >
                    {form.status === "active" ? (
                      <>
                        <UserX className="h-3.5 w-3.5" />
                        設為不在團
                      </>
                    ) : (
                      <>
                        <UserCheck className="h-3.5 w-3.5" />
                        設為在團
                      </>
                    )}
                  </button>
                </div>
                <div className="mt-3">
                  <Badge className={getStatusColor(form.status)}>
                    {getStatusLabel(form.status)}
                  </Badge>
                </div>
              </div>

              <div className="rounded-lg border border-gray-100 p-4">
                <h3 className="mb-3 text-sm font-semibold text-gray-800">
                  系統權限
                </h3>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-gray-700">管理員權限</p>
                    <p className="mt-0.5 text-xs text-gray-400">
                      {isAdmin
                        ? isBuiltinAdmin
                          ? "系統預設管理員，不可移除"
                          : "已授予管理員權限"
                        : "目前為一般使用者"}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isBuiltinAdmin && isAdmin}
                    onClick={handleToggleAdmin}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                      isAdmin
                        ? "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                        : "bg-scout-green text-white hover:bg-scout-green-dark"
                    }`}
                  >
                    {isAdmin ? (
                      <>
                        <ShieldOff className="h-3.5 w-3.5" />
                        移除管理員
                      </>
                    ) : (
                      <>
                        <Shield className="h-3.5 w-3.5" />
                        設為管理員
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="rounded-lg border border-red-100 bg-red-50/50 p-4">
                <h3 className="mb-2 text-sm font-semibold text-red-800">
                  危險操作
                </h3>
                <p className="mb-3 text-xs leading-relaxed text-red-700/80">
                  刪除後此團員將自名冊移除，無法再登入。系統預設管理員不可刪除。
                </p>
                <button
                  type="button"
                  disabled={isBuiltinAdmin}
                  onClick={handleDelete}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  刪除團員
                </button>
              </div>

              <div className="flex justify-end border-t border-gray-100 pt-4">
                <button type="button" onClick={onClose} className="btn-secondary">
                  關閉
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
        active
          ? "border-scout-green text-scout-green-dark"
          : "border-transparent text-gray-500 hover:text-gray-700"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5 text-sm">
      <span className="font-medium text-gray-700">{label}</span>
      {children}
    </label>
  );
}
