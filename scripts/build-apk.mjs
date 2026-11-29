import { spawnSync } from "child_process";
import fs from "fs";
import path from "path";

const root = process.cwd();

function run(cmd, args, extraEnv = {}) {
  const isWin = process.platform === "win32";
  const result = spawnSync(cmd, args, {
    cwd: root,
    stdio: "inherit",
    shell: isWin,
    env: { ...process.env, ...extraEnv },
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function findSdk() {
  const candidates = [
    process.env.ANDROID_HOME,
    process.env.ANDROID_SDK_ROOT,
    path.join(process.env.LOCALAPPDATA || "", "Android", "Sdk"),
    path.join(process.env.USERPROFILE || "", "AppData", "Local", "Android", "Sdk"),
    "C:\\Android\\Sdk",
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p));
}

console.log("1/3 next build");
run("npx", ["next", "build"]);

if (!fs.existsSync(path.join(root, "android"))) {
  console.log("adding android platform");
  run("npx", ["cap", "add", "android"]);
}

console.log("2/3 cap sync android");
run("npx", ["cap", "sync", "android"]);

const sdk = findSdk();
if (!sdk) {
  console.error(
    "找不到 Android SDK。請安裝 Android Studio，或設定 ANDROID_HOME 後再執行 npm run build:apk"
  );
  process.exit(1);
}

const localProps = path.join(root, "android", "local.properties");
const sdkEscaped = sdk.replace(/\\/g, "\\\\");
fs.writeFileSync(localProps, `sdk.dir=${sdkEscaped}\n`);

const gradlew = path.join(root, "android", "gradlew.bat");
if (!fs.existsSync(gradlew)) {
  console.error("找不到 android/gradlew.bat");
  process.exit(1);
}

console.log("3/3 gradle assembleDebug");
const gradleResult = spawnSync(gradlew, ["assembleDebug"], {
  cwd: path.join(root, "android"),
  stdio: "inherit",
  shell: true,
  env: {
    ...process.env,
    ANDROID_HOME: sdk,
    ANDROID_SDK_ROOT: sdk,
  },
});
if (gradleResult.status !== 0) {
  process.exit(gradleResult.status ?? 1);
}

const apkSrc = path.join(
  root,
  "android",
  "app",
  "build",
  "outputs",
  "apk",
  "debug",
  "app-debug.apk"
);
const apkDest = path.join(root, "團務系統.apk");
if (!fs.existsSync(apkSrc)) {
  console.error("Gradle 完成但找不到 APK：", apkSrc);
  process.exit(1);
}
fs.copyFileSync(apkSrc, apkDest);
console.log("已產出", apkDest);
