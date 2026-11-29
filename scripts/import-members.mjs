import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** 名冊來源：新 Google 試算表 */
export const MEMBERS_SHEET_ID = "1u07-MR7IweBhLHgiVbJnSab3VmXn3uAIbkwRWL9EZzo";
export const MEMBERS_DATA_VERSION = "2026-09-05-member-db";

function parseCSV(text) {
  const rows = [];
  let row = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") {
      row.push(cur);
      cur = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cur);
      if (row.some((x) => x !== "")) rows.push(row);
      row = [];
      cur = "";
    } else cur += c;
  }
  if (cur || row.length) {
    row.push(cur);
    rows.push(row);
  }
  return rows;
}

function mapSection(raw) {
  const s = (raw || "").trim();
  if (!s) return "童軍";
  if (s.includes("義務") || s.includes("服務") || s === "服務員") return "服務團";
  if (s.includes("幼童") || s.includes("稚齡")) return "幼童軍";
  if (s.includes("羅浮")) return "羅浮";
  if (s.includes("行義")) return "行義";
  if (s.includes("童軍")) return "童軍";
  return "童軍";
}

function mapRole(section, raw) {
  const s = (raw || "").trim();
  if (section === "服務團" || s.includes("義務") || s === "服務員")
    return "服務員";
  return "團員";
}

function parseJoinDate(ts) {
  if (!ts) return "";
  const m = ts.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  const d = new Date(ts);
  if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  return "";
}

/** 支援 19700305、1970/3/5、1970-03-05 */
function parseBirthDate(raw) {
  const s = (raw || "").trim();
  if (!s || /^n\/?a$/i.test(s)) return "";
  const compact = s.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (compact) return `${compact[1]}-${compact[2]}-${compact[3]}`;
  const slash = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/);
  if (slash)
    return `${slash[1]}-${slash[2].padStart(2, "0")}-${slash[3].padStart(2, "0")}`;
  return "";
}

function cleanText(raw) {
  const s = (raw || "").trim();
  if (!s || /^n\/?a$/i.test(s)) return "";
  return s;
}

/** 表單欄位固定順序（試算表無標題列時使用） */
const DEFAULT_HEADERS = [
  "時間戳記",
  "中文姓名：",
  "身份證字號：",
  "出生年月日",
  "電話：",
  "通訊地址：",
  "E-mail：",
  "父親姓名：",
  "父親生日：",
  "父親手機：",
  "父親LINE_ID：",
  "母親姓名：",
  "母親生日：",
  "母親手機：",
  "母親LINE_ID：",
  "特殊狀況：",
  "父親職業：",
  "母親職業：",
  "童軍級別：",
  "就讀學校/服務單位",
  "在團狀態",
];

function ensureHeaderRows(rows) {
  if (!rows.length) return rows;
  const first = rows[0].join(",");
  if (/中文姓名|時間戳記/.test(first)) return rows;
  console.log("No header row detected — using default form column order");
  return [DEFAULT_HEADERS, ...rows];
}

function parseMembersSheet(rows) {
  rows = ensureHeaderRows(rows);
  const header = rows[0];
  const col = (name) => header.findIndex((h) => h.includes(name));

  const iTs = col("時間戳記");
  const iName = col("中文姓名");
  const iId = Math.max(col("身份證字號"), col("身分證字號"));
  const iBirth = col("出生年月日");
  const iPhone = col("電話");
  const iAddress = col("通訊地址");
  const iEmail = col("E-mail");
  const iFather = col("父親姓名");
  const iFatherBirth = col("父親生日");
  const iFatherPhone = col("父親手機");
  const iFatherLine = col("父親LINE");
  const iFatherJob = col("父親職業");
  const iMother = col("母親姓名");
  const iMotherBirth = col("母親生日");
  const iMotherPhone = col("母親手機");
  const iMotherLine = col("母親LINE");
  const iMotherJob = col("母親職業");
  const iSpecial = col("特殊狀況");
  const iSection = Math.max(
    col("童軍級別"),
    col("童軍組別"),
    col("就讀類別")
  );
  const iSchool = Math.max(col("就讀學校"), col("服務單位"));
  const iStatus = Math.max(col("在團狀態"), col("狀態"));

  const seen = new Map();
  for (const cols of rows.slice(1)) {
    const name = cleanText(cols[iName]);
    const idNumber = cleanText(cols[iId]).toUpperCase();
    if (!name || !idNumber) continue;

    const rawSection = cols[iSection] || "";
    const section = mapSection(rawSection);
    const tsRaw = cleanText(cols[iTs]);
    const statusRaw = cleanText(cols[iStatus]);
    const status =
      statusRaw.includes("不在") || statusRaw.includes("離")
        ? "inactive"
        : "active";

    seen.set(idNumber, {
      idNumber,
      name,
      birthDate: parseBirthDate(cols[iBirth]),
      section,
      role: mapRole(section, rawSection),
      patrol: "—",
      phone: cleanText(cols[iPhone]),
      address: cleanText(cols[iAddress]),
      email: cleanText(cols[iEmail]),
      fatherName: cleanText(cols[iFather]),
      fatherBirthday: parseBirthDate(cols[iFatherBirth]),
      fatherPhone: cleanText(cols[iFatherPhone]),
      fatherLineId: cleanText(cols[iFatherLine]),
      fatherOccupation: cleanText(cols[iFatherJob]),
      motherName: cleanText(cols[iMother]),
      motherBirthday: parseBirthDate(cols[iMotherBirth]),
      motherPhone: cleanText(cols[iMotherPhone]),
      motherLineId: cleanText(cols[iMotherLine]),
      motherOccupation: cleanText(cols[iMotherJob]),
      specialNotes: cleanText(cols[iSpecial]),
      timestamp: tsRaw,
      joinDate: parseJoinDate(tsRaw),
      badgeLevel: cleanText(cols[iSchool]) || "—",
      status,
    });
  }
  return [...seen.values()];
}

const root = path.join(__dirname, "..");
const csvPath = [
  path.join(root, "members-new.csv"),
  path.join(root, "members-db-seed.csv"),
  path.join(root, "members-ws1.csv"),
  path.join(root, "members.csv"),
].find((p) => {
  if (!fs.existsSync(p)) return false;
  const size = fs.statSync(p).size;
  return size > 50; // 略過空白匯出
});

if (!csvPath) {
  console.error("找不到名冊 CSV（請先下載或準備 members-db-seed.csv）");
  process.exit(1);
}

const rows = parseCSV(
  fs.readFileSync(csvPath, "utf8").replace(/^\uFEFF/, "")
);
const members = parseMembersSheet(rows)
  .sort((a, b) => a.name.localeCompare(b.name, "zh-Hant"))
  .map((m, idx) => ({ id: `m${idx + 1}`, ...m }));

const outPath = path.join(root, "src", "lib", "members.generated.json");
fs.writeFileSync(outPath, JSON.stringify(members, null, 2), "utf8");

const versionPath = path.join(root, "src", "lib", "members-version.ts");
fs.writeFileSync(
  versionPath,
  `/** 名冊資料版本：變更時會清除本機覆寫（新增／刪除） */\nexport const MEMBERS_DATA_VERSION = "${MEMBERS_DATA_VERSION}";\nexport const MEMBERS_SHEET_ID = "${MEMBERS_SHEET_ID}";\n`,
  "utf8"
);

console.log(`Source: ${path.basename(csvPath)}`);
console.log(`Sheet ID: ${MEMBERS_SHEET_ID}`);
console.log(`Version: ${MEMBERS_DATA_VERSION}`);
console.log(`Total members: ${members.length} (replaced all previous)`);
const withBirth = members.filter((m) => m.birthDate).length;
const withParents = members.filter((m) => m.fatherName || m.motherName).length;
console.log(`With birthDate: ${withBirth}, with parent names: ${withParents}`);
console.log(
  "Sections:",
  Object.entries(
    members.reduce((acc, m) => {
      acc[m.section] = (acc[m.section] || 0) + 1;
      return acc;
    }, {})
  )
    .map(([k, v]) => `${k}:${v}`)
    .join(", ")
);
