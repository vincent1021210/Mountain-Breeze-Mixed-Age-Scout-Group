"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  ADMIN_DISPLAY_NAMES,
  ADMIN_ID_NUMBERS,
  REVOKED_ADMIN_IDS,
  adminDisplayName,
} from "@/lib/admins";
import { members as bundledMembers, stubAdminMember } from "@/lib/data";
import { fetchRemoteAdmins, fetchRemoteMembers } from "@/lib/members-api";
import type { Member } from "@/lib/types";
import {
  DEFAULT_SETTINGS,
  isValidTaiwanId,
  loadExtraAdmins,
  loadLocalMembers,
  loadDeletedMembers,
  loadSettings,
  saveExtraAdmins,
  saveLocalMembers,
  saveDeletedMembers,
  saveSettings,
  MEMBERS_VERSION_KEY,
  LOCAL_MEMBERS_KEY,
  DELETED_MEMBERS_KEY,
  type AppSettings,
  type MemberColumnKey,
} from "@/lib/settings";
import type { NewMemberInput } from "@/components/AddMemberModal";
import { MEMBERS_DATA_VERSION } from "@/lib/members-version";

interface SettingsContextValue {
  ready: boolean;
  settings: AppSettings;
  extraAdmins: string[];
  builtinAdmins: string[];
  adminIds: string[];
  members: Member[];
  /** 含在團／不在團，不受顯示設定過濾 */
  allMembers: Member[];
  setColumnVisible: (key: MemberColumnKey, visible: boolean) => void;
  setShowInactive: (value: boolean) => void;
  addAdmin: (idNumber: string) => { ok: boolean; message: string };
  removeAdmin: (idNumber: string) => { ok: boolean; message: string };
  addMember: (data: NewMemberInput) => { ok: boolean; message: string };
  updateMember: (
    idNumber: string,
    patch: Partial<Member>
  ) => { ok: boolean; message: string };
  deleteMember: (idNumber: string) => { ok: boolean; message: string };
  resetDisplaySettings: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function applyAdminRoles(list: Member[], adminIds: string[]): Member[] {
  const set = new Set(adminIds.map((id) => id.toUpperCase()));
  return list.map((m) =>
    set.has(m.idNumber.toUpperCase())
      ? { ...m, role: "管理員" as const }
      : m.role === "管理員"
        ? { ...m, role: m.section === "服務團" ? "服務員" : "團員" }
        : m
  );
}

function mergeMemberLists(base: Member[], local: Member[]): Member[] {
  const map = new Map<string, Member>();
  for (const m of base) {
    map.set(m.idNumber.toUpperCase(), m);
  }
  for (const m of local) {
    map.set(m.idNumber.toUpperCase(), m);
  }
  return [...map.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "zh-Hant")
  );
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [extraAdmins, setExtraAdmins] = useState<string[]>([]);
  const [localMembers, setLocalMembers] = useState<Member[]>([]);
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [remoteMembers, setRemoteMembers] = useState<Member[]>([]);
  const [remoteAdmins, setRemoteAdmins] = useState<
    { name: string; idNumber: string }[]
  >([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // 名冊來源更換時，清除本機新增／刪除覆寫，避免舊資料殘留
    try {
      const prev = localStorage.getItem(MEMBERS_VERSION_KEY);
      if (prev !== MEMBERS_DATA_VERSION) {
        localStorage.removeItem(LOCAL_MEMBERS_KEY);
        localStorage.removeItem(DELETED_MEMBERS_KEY);
        localStorage.setItem(MEMBERS_VERSION_KEY, MEMBERS_DATA_VERSION);
      }
    } catch {
      /* ignore */
    }
    setSettings(loadSettings());
    const revoked = new Set(REVOKED_ADMIN_IDS.map((id) => id.toUpperCase()));
    const extras = loadExtraAdmins().filter((id) => !revoked.has(id));
    setExtraAdmins(extras);
    saveExtraAdmins(extras);
    setLocalMembers(loadLocalMembers<Member>());
    setDeletedIds(loadDeletedMembers());

    let cancelled = false;
    (async () => {
      const [adminsResult, membersResult] = await Promise.allSettled([
        fetchRemoteAdmins(),
        fetchRemoteMembers(),
      ]);
      if (!cancelled && adminsResult.status === "fulfilled" && adminsResult.value.length > 0) {
        const revoked = new Set(REVOKED_ADMIN_IDS.map((id) => id.toUpperCase()));
        setRemoteAdmins(
          adminsResult.value
            .filter((a) => !revoked.has(a.idNumber.toUpperCase()))
            .map((a) => ({
              idNumber: a.idNumber,
              name:
                ADMIN_DISPLAY_NAMES[a.idNumber.toUpperCase()] ||
                a.name ||
                adminDisplayName(a.idNumber),
            }))
        );
      }
      if (!cancelled && membersResult.status === "fulfilled" && membersResult.value.length > 0) {
        setRemoteMembers(membersResult.value);
      }
      if (!cancelled) setReady(true);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const builtinAdmins = useMemo(
    () => ADMIN_ID_NUMBERS.map((id) => id.toUpperCase()),
    []
  );

  const remoteAdminIds = useMemo(
    () => remoteAdmins.map((a) => a.idNumber.toUpperCase()),
    [remoteAdmins]
  );

  const adminIds = useMemo(() => {
    const revoked = new Set(REVOKED_ADMIN_IDS.map((id) => id.toUpperCase()));
    return [
      ...new Set([...builtinAdmins, ...remoteAdminIds, ...extraAdmins]),
    ].filter((id) => !revoked.has(id));
  }, [builtinAdmins, extraAdmins, remoteAdminIds]);

  const roster = useMemo(() => {
    const deleted = new Set(deletedIds);
    const base = remoteMembers.length > 0 ? remoteMembers : bundledMembers;
    const merged = mergeMemberLists(base, localMembers).filter(
      (m) => !deleted.has(m.idNumber.toUpperCase())
    );
    const present = new Set(merged.map((m) => m.idNumber.toUpperCase()));
    const stubSources = [
      ...ADMIN_ID_NUMBERS.map((id) => ({
        idNumber: id.toUpperCase(),
        name: "",
      })),
      ...remoteAdmins,
    ];
    const stubs = stubSources
      .filter((a) => {
        const id = a.idNumber.toUpperCase();
        if (present.has(id)) return false;
        if (REVOKED_ADMIN_IDS.some((x) => x.toUpperCase() === id)) return false;
        present.add(id);
        return true;
      })
      .map((a) => stubAdminMember(a.idNumber, a.name));
    return [...merged, ...stubs];
  }, [localMembers, deletedIds, remoteMembers, remoteAdmins]);

  const allMembers = useMemo(
    () => applyAdminRoles(roster, adminIds),
    [roster, adminIds]
  );

  const members = useMemo(() => {
    if (ready && !settings.showInactive) {
      return allMembers.filter((m) => m.status === "active");
    }
    return allMembers;
  }, [allMembers, settings.showInactive, ready]);

  const persistSettings = useCallback((next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const setColumnVisible = useCallback(
    (key: MemberColumnKey, visible: boolean) => {
      if (key === "name") return;
      persistSettings({
        ...settings,
        visibleColumns: visible
          ? [...new Set([...settings.visibleColumns, key])]
          : settings.visibleColumns.filter((k) => k !== key),
      });
    },
    [persistSettings, settings]
  );

  const setShowInactive = useCallback(
    (value: boolean) => {
      persistSettings({ ...settings, showInactive: value });
    },
    [persistSettings, settings]
  );

  const addAdmin = useCallback(
    (idNumber: string) => {
      const id = idNumber.trim().toUpperCase();
      if (!id) return { ok: false, message: "請輸入身分證字號" };
      const found = roster.find((m) => m.idNumber.toUpperCase() === id);
      if (!found) return { ok: false, message: "名冊中找不到此身分證字號" };
      if (adminIds.includes(id))
        return { ok: false, message: "此帳號已是管理員" };
      const next = [...extraAdmins, id];
      setExtraAdmins(next);
      saveExtraAdmins(next);
      return { ok: true, message: `已將 ${found.name} 設為管理員` };
    },
    [adminIds, extraAdmins, roster]
  );

  const removeAdmin = useCallback(
    (idNumber: string) => {
      const id = idNumber.toUpperCase();
      if (builtinAdmins.includes(id)) {
        return { ok: false, message: "系統預設管理員不可移除" };
      }
      if (!extraAdmins.includes(id)) {
        return { ok: false, message: "此帳號不是可移除的管理員" };
      }
      const next = extraAdmins.filter((x) => x !== id);
      setExtraAdmins(next);
      saveExtraAdmins(next);
      const found = roster.find((m) => m.idNumber.toUpperCase() === id);
      return {
        ok: true,
        message: `已移除 ${found?.name ?? id} 的管理員權限`,
      };
    },
    [builtinAdmins, extraAdmins, roster]
  );

  const addMember = useCallback(
    (data: NewMemberInput) => {
      const idNumber = data.idNumber.trim().toUpperCase();
      const name = data.name.trim() || "未填姓名";
      if (!idNumber) return { ok: false, message: "請輸入身分證字號" };
      if (!isValidTaiwanId(idNumber))
        return { ok: false, message: "身分證字號格式不正確" };
      if (roster.some((m) => m.idNumber.toUpperCase() === idNumber))
        return { ok: false, message: "此身分證字號已存在於名冊" };

      const member: Member = {
        id: `local-${Date.now()}`,
        ...data,
        idNumber,
        name,
        birthDate: data.birthDate || "",
        gender: data.gender?.trim() || "",
        nationality: data.nationality?.trim() || "",
        troop: data.troop?.trim() || "",
        address: data.address?.trim() || "",
        fatherName: data.fatherName?.trim() || "",
        fatherBirthday: data.fatherBirthday || "",
        fatherPhone: data.fatherPhone?.trim() || "",
        fatherLineId: data.fatherLineId?.trim() || "",
        fatherOccupation: data.fatherOccupation?.trim() || "",
        motherName: data.motherName?.trim() || "",
        motherBirthday: data.motherBirthday || "",
        motherPhone: data.motherPhone?.trim() || "",
        motherLineId: data.motherLineId?.trim() || "",
        motherOccupation: data.motherOccupation?.trim() || "",
        specialNotes: data.specialNotes?.trim() || "",
        timestamp: data.timestamp || "",
        patrol: data.patrol.trim() || "—",
        badgeLevel: data.badgeLevel.trim() || "—",
      };

      // 若曾被刪除，重新加入時恢復
      if (deletedIds.includes(idNumber)) {
        const nextDeleted = deletedIds.filter((x) => x !== idNumber);
        setDeletedIds(nextDeleted);
        saveDeletedMembers(nextDeleted);
      }

      const next = [...localMembers, member];
      setLocalMembers(next);
      saveLocalMembers(next);
      return { ok: true, message: `已新增團員 ${name}` };
    },
    [deletedIds, localMembers, roster]
  );

  const updateMember = useCallback(
    (idNumber: string, patch: Partial<Member>) => {
      const id = idNumber.trim().toUpperCase();
      const existing = roster.find((m) => m.idNumber.toUpperCase() === id);
      if (!existing) return { ok: false, message: "找不到此團員" };

      const name = (patch.name ?? existing.name).trim();
      if (!name) return { ok: false, message: "請輸入姓名" };

      const updated: Member = {
        ...existing,
        ...patch,
        id: existing.id,
        idNumber: existing.idNumber,
        name,
        birthDate: patch.birthDate ?? existing.birthDate ?? "",
        gender: (patch.gender ?? existing.gender ?? "").trim(),
        nationality: (patch.nationality ?? existing.nationality ?? "").trim(),
        troop: (patch.troop ?? existing.troop ?? "").trim(),
        address: (patch.address ?? existing.address ?? "").trim(),
        fatherName: (patch.fatherName ?? existing.fatherName ?? "").trim(),
        fatherBirthday: patch.fatherBirthday ?? existing.fatherBirthday ?? "",
        fatherPhone: (patch.fatherPhone ?? existing.fatherPhone ?? "").trim(),
        fatherLineId: (patch.fatherLineId ?? existing.fatherLineId ?? "").trim(),
        fatherOccupation: (
          patch.fatherOccupation ??
          existing.fatherOccupation ??
          ""
        ).trim(),
        motherName: (patch.motherName ?? existing.motherName ?? "").trim(),
        motherBirthday: patch.motherBirthday ?? existing.motherBirthday ?? "",
        motherPhone: (patch.motherPhone ?? existing.motherPhone ?? "").trim(),
        motherLineId: (patch.motherLineId ?? existing.motherLineId ?? "").trim(),
        motherOccupation: (
          patch.motherOccupation ??
          existing.motherOccupation ??
          ""
        ).trim(),
        specialNotes: (patch.specialNotes ?? existing.specialNotes ?? "").trim(),
        timestamp: patch.timestamp ?? existing.timestamp ?? "",
        patrol: (patch.patrol ?? existing.patrol).trim() || "—",
        badgeLevel: (patch.badgeLevel ?? existing.badgeLevel).trim() || "—",
        phone: (patch.phone ?? existing.phone).trim(),
        email: (patch.email ?? existing.email).trim(),
      };

      // 管理員身分由 adminIds 控制，勿寫入職務欄覆蓋
      if (adminIds.includes(id)) {
        updated.role = existing.role;
      }

      const without = localMembers.filter(
        (m) => m.idNumber.toUpperCase() !== id
      );
      const next = [...without, updated];
      setLocalMembers(next);
      saveLocalMembers(next);
      return { ok: true, message: `已更新 ${name} 的個人訊息` };
    },
    [adminIds, localMembers, roster]
  );

  const deleteMember = useCallback(
    (idNumber: string) => {
      const id = idNumber.trim().toUpperCase();
      const existing = roster.find((m) => m.idNumber.toUpperCase() === id);
      if (!existing) return { ok: false, message: "找不到此團員" };
      if (builtinAdmins.includes(id)) {
        return { ok: false, message: "系統預設管理員不可刪除" };
      }

      const nextLocal = localMembers.filter(
        (m) => m.idNumber.toUpperCase() !== id
      );
      setLocalMembers(nextLocal);
      saveLocalMembers(nextLocal);

      if (!deletedIds.includes(id)) {
        const nextDeleted = [...deletedIds, id];
        setDeletedIds(nextDeleted);
        saveDeletedMembers(nextDeleted);
      }

      if (extraAdmins.includes(id)) {
        const nextAdmins = extraAdmins.filter((x) => x !== id);
        setExtraAdmins(nextAdmins);
        saveExtraAdmins(nextAdmins);
      }

      return { ok: true, message: `已刪除團員 ${existing.name}` };
    },
    [builtinAdmins, deletedIds, extraAdmins, localMembers, roster]
  );

  const resetDisplaySettings = useCallback(() => {
    persistSettings(DEFAULT_SETTINGS);
  }, [persistSettings]);

  return (
    <SettingsContext.Provider
      value={{
        ready,
        settings,
        extraAdmins,
        builtinAdmins,
        adminIds,
        members,
        allMembers,
        setColumnVisible,
        setShowInactive,
        addAdmin,
        removeAdmin,
        addMember,
        updateMember,
        deleteMember,
        resetDisplaySettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}
