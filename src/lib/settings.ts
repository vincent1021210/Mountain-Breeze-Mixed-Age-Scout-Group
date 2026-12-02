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
  | "gender"
  | "nationality"
  | "troop"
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
  { key: "gender", label: "性別" },
  { key: "nationality", label: "國籍" },
  { key: "troop", label: "團次" },
  { key: "phone", label: "電話" },
  { key: "fatherName", label: "父親姓名" },
  { key: "motherName", label: "母親姓名" },
  { key: "specialNotes", label: "特殊狀況" },
  { key: "section", label: "童軍級別" },
];

export interface AppSettings {
  visibleColumns: MemberColumnKey[];
  showInactive: boolean;
  /** 欄位清單版本：升級時補上三項登記新增欄位 */
  columnSchemaVersion: number;
}

export const COLUMN_SCHEMA_VERSION = 2;

export const DEFAULT_SETTINGS: AppSettings = {
  visibleColumns: [
    "name",
    "idNumber",
    "birthDate",
    "gender",
    "nationality",
    "troop",
    "phone",
    "fatherName",
    "motherName",
    "specialNotes",
    "section",
  ],
  showInactive: true,
  columnSchemaVersion: COLUMN_SCHEMA_VERSION,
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

    const columns = useDefaults
      ? DEFAULT_SETTINGS.visibleColumns
      : (["name", ...filtered.filter((k) => k !== "name")] as MemberColumnKey[]);
    const schemaVersion = parsed.columnSchemaVersion ?? 1;
    const migrated =
      schemaVersion >= COLUMN_SCHEMA_VERSION
        ? columns
        : [
            ...columns,
            ...(["gender", "nationality", "troop"] as MemberColumnKey[]).filter(
              (k) => !columns.includes(k)
            ),
          ];

    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      columnSchemaVersion: COLUMN_SCHEMA_VERSION,
      visibleColumns: migrated,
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
/** 戶政身分證檢查碼（字母對應與加權） */
const TAIWAN_ID_LETTER: Record<string, number> = {
  A: 10, B: 11, C: 12, D: 13, E: 14, F: 15, G: 16, H: 17, I: 34,
  J: 18, K: 19, L: 20, M: 21, N: 22, O: 35, P: 23, Q: 24, R: 25,
  S: 26, T: 27, U: 28, V: 29, W: 32, X: 30, Y: 31, Z: 33,
};

export function isValidTaiwanId(id: string): boolean {
  const value = id.trim().toUpperCase();
  if (!/^[A-Z][12]\d{8}$/.test(value)) return false;
  const letter = TAIWAN_ID_LETTER[value[0]];
  if (letter == null) return false;
  const n1 = Math.floor(letter / 10);
  const n2 = letter % 10;
  const digits = value.slice(1).split("").map(Number);
  const sum =
    n1 * 1 +
    n2 * 9 +
    digits[0] * 8 +
    digits[1] * 7 +
    digits[2] * 6 +
    digits[3] * 5 +
    digits[4] * 4 +
    digits[5] * 3 +
    digits[6] * 2 +
    digits[7] * 1 +
    digits[8] * 1;
  return sum % 10 === 0;
}
