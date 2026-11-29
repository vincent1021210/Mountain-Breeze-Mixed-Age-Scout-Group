import fs from "fs";

const members = JSON.parse(fs.readFileSync("scripts/push-members.json", "utf8"));

const HEADERS = [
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

function statusLabel(s) {
  const t = String(s || "").trim();
  if (!t) return "在團";
  if (t === "inactive" || t.includes("不在") || t.includes("離")) return "不在團";
  return "在團";
}

function cell(v) {
  return String(v ?? "").replace(/\t/g, " ").replace(/\r?\n/g, " ");
}

const lines = [HEADERS.join("\t")];
for (const m of members) {
  lines.push(
    [
      m.timestamp || m.joinDate || "",
      m.name || "",
      String(m.idNumber || "").toUpperCase(),
      m.birthDate || "",
      m.phone || "",
      m.address || "",
      m.email || "",
      m.fatherName || "",
      m.fatherBirthday || "",
      m.fatherPhone || "",
      m.fatherLineId || "",
      m.motherName || "",
      m.motherBirthday || "",
      m.motherPhone || "",
      m.motherLineId || "",
      m.specialNotes || "",
      m.fatherOccupation || "",
      m.motherOccupation || "",
      m.section || "",
      m.school || m.badgeLevel || "",
      statusLabel(m.status),
    ]
      .map(cell)
      .join("\t")
  );
}

fs.writeFileSync("scripts/members-push.tsv", lines.join("\r\n"), "utf8");
console.log("tsv rows", members.length + 1);
