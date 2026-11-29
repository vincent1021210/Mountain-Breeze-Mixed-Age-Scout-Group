"use client";

import { useState } from "react";
import Image from "next/image";
import { User, ArrowRight, AlertCircle, UserPlus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/contexts/SettingsContext";
import { AddMemberModal } from "@/components/AddMemberModal";
import { onChineseInvalid, onChineseInput } from "@/lib/form-validity";

export default function LoginPage() {
  const { login } = useAuth();
  const { addMember } = useSettings();
  const [idNumber, setIdNumber] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const success = login(idNumber.trim());
    if (!success) {
      setError("查無此身分證字號，請重新輸入");
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-pattern flex min-h-screen items-center justify-center p-4">
      <div className="glass-panel flex w-full max-w-md flex-col items-center rounded-xl p-container-padding shadow-lg">
        <div className="mb-stack-lg flex flex-col items-center text-center">
          <Image
            src="/logo.png"
            alt="山風複式童軍團團徽"
            width={96}
            height={96}
            className="mb-stack-md h-24 w-24 rounded-full bg-white object-contain"
            priority
          />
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
            <label
              htmlFor="idNumber"
              className="block text-label-md font-medium tracking-wide text-on-surface"
            >
              帳號 (身分證字號)
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-outline-variant" />
              <input
                id="idNumber"
                type="text"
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
            disabled={submitting}
            className="mt-stack-md flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 text-label-md font-medium text-on-primary shadow-sm transition-all duration-200 hover:bg-surface-tint active:scale-[0.98] disabled:opacity-60"
          >
            {submitting ? "登入中..." : "登入系統"}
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

          <p className="text-center text-label-md text-on-surface-variant/60">
            請使用團員身分證字號登入
            <br />
            管理員示範：R120122664（李旭豐）
          </p>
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
