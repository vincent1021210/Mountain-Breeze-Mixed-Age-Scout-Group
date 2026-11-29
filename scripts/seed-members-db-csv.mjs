import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const members = JSON.parse(
  fs.readFileSync(path.join(root, "src/lib/members.generated.json"), "utf8")
);

const headers = [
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

function esc(v) {
  const s = String(v ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function ymd(d) {
  return (d || "").replace(/-/g, "");
}

const rows = members.map((m) =>
  [
    m.timestamp || m.joinDate || "",
    m.name,
    m.idNumber,
    ymd(m.birthDate),
    m.phone,
    m.address,
    m.email,
    m.fatherName,
    ymd(m.fatherBirthday),
    m.fatherPhone,
    m.fatherLineId,
    m.motherName,
    ymd(m.motherBirthday),
    m.motherPhone,
    m.motherLineId,
    m.specialNotes,
    m.fatherOccupation,
    m.motherOccupation,
    m.section,
    m.badgeLevel === "—" ? "" : m.badgeLevel,
    m.status === "active" ? "在團" : "不在團",
  ]
    .map(esc)
    .join(",")
);

const out = path.join(root, "members-db-seed.csv");
fs.writeFileSync(out, "\uFEFF" + [headers.join(","), ...rows].join("\r\n"), "utf8");
console.log(`Wrote ${members.length} rows -> ${out}`);
