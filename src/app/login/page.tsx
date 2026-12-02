"use client";

import { useState } from "react";
import { User, ArrowRight, AlertCircle, UserPlus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/contexts/SettingsContext";
import { AddMemberModal } from "@/components/AddMemberModal";
import { ScoutLogo } from "@/components/ScoutLogo";
import { onChineseInvalid, onChineseInput } from "@/lib/form-validity";
import { isValidTaiwanId } from "@/lib/settings";

export default function LoginPage() {
  const { login } = useAuth();
  const { addMember, ready, adminIds } = useSettings();
  const [idNumber, setIdNumber] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [showIdNumber, setShowIdNumber] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const trimmed = idNumber.trim();
    const success = login(trimmed);
    if (!success) {
      const isAdminId = adminIds.includes(trimmed.toUpperCase());
      setError(
        isAdminId || isValidTaiwanId(trimmed)
          ? "查無此身分證字號，請重新輸入"
          : "身分證字號格式不正確，請重新核對",
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-pattern flex min-h-screen items-center justify-center p-4">
      <div className="glass-panel flex w-full max-w-md flex-col items-center rounded-xl p-container-padding shadow-lg">
        <div className="mb-stack-lg flex flex-col items-center text-center">
          <div className="mb-stack-md">
            <ScoutLogo size="lg" />
          </div>
          <h1 className="mb-stack-sm text-headline-md font-semibold text-primary">
            山風童軍團團務系統
          </h1>
          <p className="text-body-md text-on-surface-variant">
            歡迎回來，請登入以繼續操作。
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          onInvalid={onChineseInvalid}
          onInput={onChineseInput}
          className="w-full space-y-stack-md"
        >
          {error && (
            <div className="flex items-center gap-2 rounded bg-error-container px-3 py-2.5 text-body-md text-on-error-container">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="space-y-stack-sm">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="idNumber"
                className="block text-label-md font-medium tracking-wide text-on-surface"
              >
                帳號 (身分證字號)
              </label>
              <button
                type="button"
                role="switch"
                aria-checked={showIdNumber}
                onClick={() => setShowIdNumber((open) => !open)}
                className="flex shrink-0 items-center gap-2 text-label-md text-on-surface-variant"
              >
                <span>{showIdNumber ? "顯示" : "隱藏"}</span>
                <span
                  className={`relative inline-flex h-6 w-11 rounded-full transition-colors ${
                    showIdNumber ? "bg-primary" : "bg-outline-variant"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-[left] ${
                      showIdNumber ? "left-[1.35rem]" : "left-0.5"
                    }`}
                  />
                </span>
              </button>
            </div>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-outline-variant" />
              <input
                id="idNumber"
                type={showIdNumber ? "text" : "password"}
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value.toUpperCase())}
                placeholder="請輸入您的身分證字號"
                autoComplete="username"
                required
                className="w-full rounded border border-outline-variant bg-surface py-2 pl-10 pr-4 text-body-md text-on-surface placeholder:text-on-surface-variant/50 transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !ready}
            className="mt-stack-md flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 text-label-md font-medium text-on-primary shadow-sm transition-all duration-200 hover:bg-surface-tint active:scale-[0.98] disabled:opacity-60"
          >
            {!ready ? "載入管理員名單..." : submitting ? "登入中..." : "登入系統"}
            <ArrowRight className="h-[18px] w-[18px]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setError("");
              setRegisterOpen(true);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-outline-variant bg-white py-3 text-label-md font-medium text-on-surface transition-all duration-200 hover:bg-surface-container-low active:scale-[0.98]"
          >
            <UserPlus className="h-[18px] w-[18px]" />
            註冊
          </button>
        </form>
      </div>

      <AddMemberModal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        variant="register"
        title="註冊"
        submitLabel="完成註冊"
        onSubmit={(data) => {
          const result = addMember(data);
          if (result.ok) {
            login(data.idNumber.trim().toUpperCase());
          }
          return result;
        }}
      />
    </div>
  );
}
