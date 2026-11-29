import fs from "fs";

const code = fs.readFileSync("scripts/Code.gs", "utf8");
const tsv = fs.readFileSync("scripts/members-push.tsv", "utf8");

const pushFn = `
/** 以 TSV 整批寫入團員試算表（可於編輯器或 clasp run 執行） */
function pushMembersFromTsv() {
  var tsv = ${JSON.stringify(tsv)};
  var lines = tsv.split(/\\r?\\n/).filter(function (l) { return String(l).trim() !== ''; });
  if (lines.length < 2) throw new Error('no data');
  var rows = lines.map(function (line) { return line.split('\\t'); });
  var sheet = getSheet_();
  sheet.clear();
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  Logger.log('pushMembersFromTsv ok rows=' + (rows.length - 1));
  return rows.length - 1;
}
`;

const outDir = "scripts/apps-script-project";
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  `${outDir}/.clasp.json`,
  JSON.stringify(
    {
      scriptId: "1ZHuyUizezeUW246H5c2I6WfKj1ibI7KB-Sv-wDQ4qc3TrAi4xFSPld4B",
      rootDir: ".",
    },
    null,
    2
  )
);
fs.writeFileSync(`${outDir}/appsscript.json`, JSON.stringify({
  timeZone: "Asia/Taipei",
  dependencies: {},
  exceptionLogging: "STACKDRIVER",
  runtimeVersion: "V8",
}, null, 2));

let merged = code;
if (merged.includes("function pushMembersFromTsv")) {
  merged = merged.replace(/\/\*\* 以 TSV[\s\S]*?^}/m, "").trimEnd() + "\n";
}
merged = merged.trimEnd() + "\n" + pushFn;
fs.writeFileSync(`${outDir}/Code.gs`, merged);
console.log("wrote", outDir, "bytes", merged.length, "rows", tsv.trim().split(/\r?\n/).length - 1);
