"use client";

import { useEffect, useId, useState } from "react";
import { X } from "lucide-react";
import type { Member, MemberRole, MemberSection } from "@/lib/types";
import { isValidTaiwanId } from "@/lib/settings";
import { onChineseInvalid, onChineseInput } from "@/lib/form-validity";

export type NewMemberInput = Omit<Member, "id">;

const SECTIONS: MemberSection[] = [
  "幼童軍",
  "童軍",
  "行義",
  "羅浮",
  "服務團",
];

const ROLES: MemberRole[] = [
  "團員",
  "小隊長",
  "團長",
  "副團長",
  "服務員",
];

const emptyForm: NewMemberInput = {
  idNumber: "",
  name: "",
  birthDate: "",
  gender: "",
  nationality: "台灣",
  troop: "",
  section: "童軍",
  role: "團員",
  patrol: "—",
  phone: "",
  address: "",
  email: "",
  fatherName: "",
  fatherBirthday: "",
  fatherPhone: "",
  fatherLineId: "",
  fatherOccupation: "",
  motherName: "",
  motherBirthday: "",
  motherPhone: "",
  motherLineId: "",
  motherOccupation: "",
  specialNotes: "",
  timestamp: "",
  joinDate: new Date().toISOString().slice(0, 10),
  badgeLevel: "—",
  status: "active",
};

interface AddMemberModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: NewMemberInput) => { ok: boolean; message: string };
  title?: string;
  submitLabel?: string;
  variant?: "admin" | "register";
}

export function AddMemberModal({
  open,
  onClose,
  onSubmit,
  title = "新增團員",
  submitLabel = "確認新增",
  variant = "admin",
}: AddMemberModalProps) {
  const titleId = useId();
  const [form, setForm] = useState<NewMemberInput>(emptyForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({
        ...emptyForm,
        joinDate: new Date().toISOString().slice(0, 10),
      });
      setError("");
      setSubmitting(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  function update<K extends keyof NewMemberInput>(
    key: K,
    value: NewMemberInput[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const name =
      form.name.trim() || (variant === "register" ? "未填姓名" : "");
    const idNumber = form.idNumber.trim().toUpperCase();
    const fatherName = form.fatherName.trim();
    const motherName = form.motherName.trim();
    const fatherPhone = form.fatherPhone.trim();
    const motherPhone = form.motherPhone.trim();

    if (variant === "register") {
      if (!idNumber) {
        setError("請輸入身分證字號");
        return;
      }
      if (!isValidTaiwanId(idNumber)) {
        setError("身分證字號格式不正確（例：A123456789）");
        return;
      }
      if (!form.birthDate) {
        setError("請輸入出生年月日");
        return;
      }
      if (!form.gender.trim()) {
        setError("請選擇性別");
        return;
      }
      if (!form.nationality.trim()) {
        setError("請填寫國籍");
        return;
      }
      if (!form.troop.trim()) {
        setError("請填寫團次");
        return;
      }
      if (!fatherPhone) {
        setError("請輸入父親電話");
        return;
      }
      if (!motherPhone) {
        setError("請輸入母親電話");
        return;
      }
      if (!fatherName && !motherName) {
        setError("請至少填寫父親或母親姓名");
        return;
      }
      if (!form.section) {
        setError("請選擇童軍級別");
        return;
      }
    } else {
      if (!name) {
        setError("請輸入姓名");
        return;
      }
      if (!idNumber) {
        setError("請輸入身分證字號");
        return;
      }
      if (!isValidTaiwanId(idNumber)) {
        setError("身分證字號格式不正確（例：A123456789）");
        return;
      }
    }

    setSubmitting(true);
    const result = onSubmit({
      ...form,
      name,
      idNumber,
      birthDate: form.birthDate,
      gender: form.gender.trim(),
      nationality: form.nationality.trim(),
      troop: form.troop.trim(),
      address: form.address.trim(),
      fatherName,
      fatherBirthday: form.fatherBirthday,
      fatherPhone,
      fatherLineId: form.fatherLineId.trim(),
      fatherOccupation: form.fatherOccupation.trim(),
      motherName,
      motherBirthday: form.motherBirthday,
      motherPhone,
      motherLineId: form.motherLineId.trim(),
      motherOccupation: form.motherOccupation.trim(),
      specialNotes: form.specialNotes.trim(),
      timestamp: form.timestamp || new Date().toLocaleString("zh-TW"),
      patrol: form.patrol.trim() || "—",
      phone: form.phone.trim(),
      email: form.email.trim(),
      badgeLevel: form.badgeLevel.trim() || "—",
      joinDate: form.joinDate || new Date().toISOString().slice(0, 10),
    });

    if (!result.ok) {
      setError(result.message);
      setSubmitting(false);
      return;
    }
    onClose();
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
        className="relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-xl border border-outline-variant/30 bg-white shadow-xl sm:max-w-lg sm:rounded-xl"
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4">
          <h2 id={titleId} className="text-lg font-semibold text-scout-green-dark">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-50 hover:text-gray-600"
            aria-label="關閉視窗"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          onInvalid={onChineseInvalid}
          onInput={onChineseInput}
          className="space-y-4 px-5 py-5"
        >
          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {variant === "register" ? (
              <>
                <Field label="身分證字號" required>
                  <input
                    required
                    value={form.idNumber}
                    onChange={(e) =>
                      update("idNumber", e.target.value.toUpperCase())
                    }
                    className="input-field font-mono"
                    placeholder="A123456789"
                    maxLength={10}
                  />
                </Field>
                <Field label="出生年月日" required>
                  <input
                    required
                    type="date"
                    value={form.birthDate}
                    onChange={(e) => update("birthDate", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="性別" required>
                  <select
                    required
                    value={form.gender}
                    onChange={(e) => update("gender", e.target.value)}
                    className="input-field"
                  >
                    <option value="" disabled>
                      請選擇
                    </option>
                    <option value="男">男</option>
                    <option value="女">女</option>
                  </select>
                </Field>
                <Field label="國籍" required>
                  <input
                    required
                    value={form.nationality}
                    onChange={(e) => update("nationality", e.target.value)}
                    className="input-field"
                    placeholder="台灣"
                  />
                </Field>
                <Field label="團次" required>
                  <input
                    required
                    value={form.troop}
                    onChange={(e) => update("troop", e.target.value)}
                    className="input-field"
                    placeholder="55"
                  />
                </Field>
                <Field label="父親電話" required>
                  <input
                    required
                    value={form.fatherPhone}
                    onChange={(e) => update("fatherPhone", e.target.value)}
                    className="input-field"
                    placeholder="09xxxxxxxx"
                    inputMode="tel"
                  />
                </Field>
                <Field label="母親電話" required>
                  <input
                    required
                    value={form.motherPhone}
                    onChange={(e) => update("motherPhone", e.target.value)}
                    className="input-field"
                    placeholder="09xxxxxxxx"
                    inputMode="tel"
                  />
                </Field>
                <Field label="自己電話">
                  <input
                    value={form.phone}
                    onChange={(e) => update("phone", e.target.value)}
                    className="input-field"
                    placeholder="09xxxxxxxx"
                    inputMode="tel"
                  />
                </Field>
                <Field
                  label="父親名字"
                  hint="父親／母親名字至少填一項"
                >
                  <input
                    value={form.fatherName}
                    onChange={(e) => update("fatherName", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="父親生日">
                  <input
                    type="date"
                    value={form.fatherBirthday}
                    onChange={(e) => update("fatherBirthday", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="父親職業">
                  <input
                    value={form.fatherOccupation}
                    onChange={(e) => update("fatherOccupation", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="母親名字">
                  <input
                    value={form.motherName}
                    onChange={(e) => update("motherName", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="母親生日">
                  <input
                    type="date"
                    value={form.motherBirthday}
                    onChange={(e) => update("motherBirthday", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="母親職業">
                  <input
                    value={form.motherOccupation}
                    onChange={(e) => update("motherOccupation", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="自己名字">
                  <input
                    value={form.name}
                    onChange={(e) => update("name", e.target.value)}
                    className="input-field"
                    placeholder="可留空"
                  />
                </Field>
                <Field label="特殊情況">
                  <input
                    value={form.specialNotes}
                    onChange={(e) => update("specialNotes", e.target.value)}
                    className="input-field"
                    placeholder="過敏、特殊需求等"
                  />
                </Field>
                <Field label="童軍級別" required>
                  <select
                    required
                    value={form.section}
                    onChange={(e) =>
                      update("section", e.target.value as MemberSection)
                    }
                    className="input-field"
                  >
                    {SECTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </Field>
              </>
            ) : (
              <>
                <Field label="中文姓名" required>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => update("name", e.target.value)}
                    className="input-field"
                    placeholder="中文姓名"
                  />
                </Field>
                <Field label="身分證字號" required>
                  <input
                    required
                    value={form.idNumber}
                    onChange={(e) =>
                      update("idNumber", e.target.value.toUpperCase())
                    }
                    className="input-field font-mono"
                    placeholder="A123456789"
                    maxLength={10}
                  />
                </Field>
                <Field label="出生年月日">
                  <input
                    type="date"
                    value={form.birthDate}
                    onChange={(e) => update("birthDate", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="性別" required>
                  <select
                    required
                    value={form.gender}
                    onChange={(e) => update("gender", e.target.value)}
                    className="input-field"
                  >
                    <option value="" disabled>
                      請選擇
                    </option>
                    <option value="男">男</option>
                    <option value="女">女</option>
                  </select>
                </Field>
                <Field label="國籍" required>
                  <input
                    required
                    value={form.nationality}
                    onChange={(e) => update("nationality", e.target.value)}
                    className="input-field"
                    placeholder="台灣"
                  />
                </Field>
                <Field label="團次" required>
                  <input
                    required
                    value={form.troop}
                    onChange={(e) => update("troop", e.target.value)}
                    className="input-field"
                    placeholder="55"
                  />
                </Field>
                <Field label="電話">
                  <input
                    value={form.phone}
                    onChange={(e) => update("phone", e.target.value)}
                    className="input-field"
                    placeholder="09xxxxxxxx"
                    inputMode="tel"
                  />
                </Field>
                <Field label="通訊地址">
                  <input
                    value={form.address}
                    onChange={(e) => update("address", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="E-mail">
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => update("email", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="父親姓名">
                  <input
                    value={form.fatherName}
                    onChange={(e) => update("fatherName", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="父親生日">
                  <input
                    type="date"
                    value={form.fatherBirthday}
                    onChange={(e) => update("fatherBirthday", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="父親手機">
                  <input
                    value={form.fatherPhone}
                    onChange={(e) => update("fatherPhone", e.target.value)}
                    className="input-field"
                    inputMode="tel"
                  />
                </Field>
                <Field label="父親 LINE_ID">
                  <input
                    value={form.fatherLineId}
                    onChange={(e) => update("fatherLineId", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="母親姓名">
                  <input
                    value={form.motherName}
                    onChange={(e) => update("motherName", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="母親生日">
                  <input
                    type="date"
                    value={form.motherBirthday}
                    onChange={(e) => update("motherBirthday", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="母親手機">
                  <input
                    value={form.motherPhone}
                    onChange={(e) => update("motherPhone", e.target.value)}
                    className="input-field"
                    inputMode="tel"
                  />
                </Field>
                <Field label="母親 LINE_ID">
                  <input
                    value={form.motherLineId}
                    onChange={(e) => update("motherLineId", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="特殊狀況">
                  <input
                    value={form.specialNotes}
                    onChange={(e) => update("specialNotes", e.target.value)}
                    className="input-field"
                    placeholder="過敏、特殊需求等"
                  />
                </Field>
                <Field label="父親職業">
                  <input
                    value={form.fatherOccupation}
                    onChange={(e) => update("fatherOccupation", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="母親職業">
                  <input
                    value={form.motherOccupation}
                    onChange={(e) => update("motherOccupation", e.target.value)}
                    className="input-field"
                  />
                </Field>
                <Field label="童軍級別" required>
                  <select
                    value={form.section}
                    onChange={(e) =>
                      update("section", e.target.value as MemberSection)
                    }
                    className="input-field"
                  >
                    {SECTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="職務" required>
                  <select
                    value={form.role}
                    onChange={(e) => update("role", e.target.value as MemberRole)}
                    className="input-field"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="狀態">
                  <select
                    value={form.status}
                    onChange={(e) =>
                      update("status", e.target.value as Member["status"])
                    }
                    className="input-field"
                  >
                    <option value="active">在團</option>
                    <option value="inactive">不在團</option>
                  </select>
                </Field>
              </>
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
            <button type="button" onClick={onClose} className="btn-secondary">
              取消
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary disabled:opacity-60"
            >
              {submitting ? "儲存中..." : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5 text-sm">
      <span className="font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      {children}
      {hint && <span className="block text-xs text-gray-400">{hint}</span>}
    </label>
  );
}
