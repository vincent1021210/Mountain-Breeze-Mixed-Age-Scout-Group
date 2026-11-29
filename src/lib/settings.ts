export const SETTINGS_STORAGE_KEY = "scout-settings";
export const EXTRA_ADMINS_KEY = "scout-extra-admins";
export const LOCAL_MEMBERS_KEY = "scout-local-members";
export const DELETED_MEMBERS_KEY = "scout-deleted-members";
export const MEMBERS_VERSION_KEY = "scout-members-data-version";

/** 團員列表顯示欄位（對應試算表紅字欄位） */
export type MemberColumnKey =
  | "name"
  | "idNumber"
  | "birthDate"
  | "phone"
  | "fatherName"
  | "motherName"
  | "specialNotes"
  | "section";

export const MEMBER_COLUMN_OPTIONS: {
  key: MemberColumnKey;
  label: string;
  locked?: boolean;
}[] = [
  { key: "name", label: "中文姓名", locked: true },
  { key: "idNumber", label: "身分證字號" },
  { key: "birthDate", label: "出生年月日" },
  { key: "phone", label: "電話" },
  { key: "fatherName", label: "父親姓名" },
  { key: "motherName", label: "母親姓名" },
  { key: "specialNotes", label: "特殊狀況" },
  { key: "section", label: "童軍級別" },
];

export interface AppSettings {
  visibleColumns: MemberColumnKey[];
  showInactive: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  visibleColumns: [
    "name",
    "idNumber",
    "birthDate",
    "phone",
    "fatherName",
    "motherName",
    "specialNotes",
    "section",
  ],
  showInactive: true,
};

const VALID_COLUMN_KEYS = new Set(
  MEMBER_COLUMN_OPTIONS.map((c) => c.key)
);

export function loadSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const filtered = (parsed.visibleColumns || []).filter((k): k is MemberColumnKey =>
      VALID_COLUMN_KEYS.has(k as MemberColumnKey)
    );
    // 舊版欄位結構（旅別／職務等）自動改為紅字欄位預設
    const useDefaults =
      !filtered.length ||
      !filtered.includes("birthDate") ||
      !filtered.includes("fatherName");

    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      visibleColumns: useDefaults
        ? DEFAULT_SETTINGS.visibleColumns
        : (["name", ...filtered.filter((k) => k !== "name")] as MemberColumnKey[]),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}

export function loadExtraAdmins(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(EXTRA_ADMINS_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as string[];
    return list.map((id) => id.trim().toUpperCase()).filter(Boolean);
  } catch {
    return [];
  }
}

export function saveExtraAdmins(ids: string[]): void {
  if (typeof window === "undefined") return;
  const normalized = [
    ...new Set(ids.map((id) => id.trim().toUpperCase()).filter(Boolean)),
  ];
  localStorage.setItem(EXTRA_ADMINS_KEY, JSON.stringify(normalized));
}

export function loadLocalMembers<T>(): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_MEMBERS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as T[];
  } catch {
    return [];
  }
}

export function saveLocalMembers<T>(list: T[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(LOCAL_MEMBERS_KEY, JSON.stringify(list));
}

export function loadDeletedMembers(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(DELETED_MEMBERS_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as string[];
    return list.map((id) => id.trim().toUpperCase()).filter(Boolean);
  } catch {
    return [];
  }
}

export function saveDeletedMembers(ids: string[]): void {
  if (typeof window === "undefined") return;
  const normalized = [
    ...new Set(ids.map((id) => id.trim().toUpperCase()).filter(Boolean)),
  ];
  localStorage.setItem(DELETED_MEMBERS_KEY, JSON.stringify(normalized));
}

/** 簡易身分證字號格式：1 英文字母 + 9 數字 */
export function isValidTaiwanId(id: string): boolean {
  return /^[A-Z][12]\d{8}$/i.test(id.trim());
}
