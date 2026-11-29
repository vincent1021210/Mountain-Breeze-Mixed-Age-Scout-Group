/** 系統管理員身分證字號（試算表第二頁「管理員名單」） */
export const ADMIN_ID_NUMBERS: string[] = [
  "R120122664",
];

export const ADMIN_DISPLAY_NAMES: Record<string, string> = {
  R120122664: "李旭豐",
};

export function adminDisplayName(idNumber: string): string {
  const key = idNumber.trim().toUpperCase();
  return ADMIN_DISPLAY_NAMES[key] ?? "管理員";
}
