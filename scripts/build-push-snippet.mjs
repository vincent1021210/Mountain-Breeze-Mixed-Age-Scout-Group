import fs from "fs";

const members = JSON.parse(
  fs.readFileSync("src/lib/members.generated.json", "utf8")
).map((m) => ({
  timestamp: m.timestamp || m.joinDate || "",
  name: m.name,
  idNumber: m.idNumber,
  birthDate: m.birthDate || "",
  phone: m.phone || "",
  address: m.address || "",
  email: m.email || "",
  fatherName: m.fatherName || "",
  fatherBirthday: m.fatherBirthday || "",
  fatherPhone: m.fatherPhone || "",
  fatherLineId: m.fatherLineId || "",
  fatherOccupation: m.fatherOccupation || "",
  motherName: m.motherName || "",
  motherBirthday: m.motherBirthday || "",
  motherPhone: m.motherPhone || "",
  motherLineId: m.motherLineId || "",
  motherOccupation: m.motherOccupation || "",
  specialNotes: m.specialNotes || "",
  section: m.section || "",
  school: m.badgeLevel === "—" ? "" : m.badgeLevel || "",
  badgeLevel: m.badgeLevel === "—" ? "" : m.badgeLevel || "",
  status: m.status || "active",
  joinDate: m.joinDate || "",
}));

const json = JSON.stringify(members);
const b64 = Buffer.from(json, "utf8").toString("base64");
fs.writeFileSync("scripts/push-members-b64.txt", b64, "utf8");
fs.writeFileSync("scripts/push-members.json", json, "utf8");

const fn = `/** 將本機名冊整批寫入試算表（可於編輯器執行） */
function pushMembersToSheet() {
  var b64 = ${JSON.stringify(b64)};
  var json = Utilities.newBlob(Utilities.base64Decode(b64)).getDataAsString('UTF-8');
  var members = JSON.parse(json);
  replaceAllMembers_(members);
  Logger.log('pushMembersToSheet ok count=' + members.length);
}
`;

fs.writeFileSync("scripts/pushMembersToSheet.snippet.gs", fn, "utf8");
console.log("members", members.length, "jsonKB", (json.length / 1024).toFixed(1), "fnKB", (fn.length / 1024).toFixed(1));
