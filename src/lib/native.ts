import { Capacitor } from "@capacitor/core";

/** Android／iOS App（非瀏覽器） */
export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

/** APK 開啟時自動登入的管理員身分證字號 */
export const NATIVE_AUTO_LOGIN_ID = "R120122664";
