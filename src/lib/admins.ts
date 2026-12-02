/** 系統管理員帳號（試算表第二頁「管理員名單」） */
export const ADMIN_ID_NUMBERS: string[] = [
  "SOS321321",
];

/** 已撤銷、不可再視為管理員 */
export const REVOKED_ADMIN_IDS: string[] = [
  "R120122664",
];

export const ADMIN_DISPLAY_NAMES: Record<string, string> = {
  SOS321321: "SOS緊急帳號",
};

export function adminDisplayName(idNumber: string): string {
  const key = idNumber.trim().toUpperCase();
  return ADMIN_DISPLAY_NAMES[key] ?? "管理員";
}
