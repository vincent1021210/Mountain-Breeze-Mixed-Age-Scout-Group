import fs from "fs";

const tsv = fs.readFileSync("scripts/members-push.tsv", "utf8");

const fn = `/** 以 TSV 整批寫入團員試算表（可於編輯器執行） */
function pushMembersFromTsv() {
  var tsv = ${JSON.stringify(tsv)};
  var lines = tsv.split(/\\r?\\n/).filter(function (l) { return String(l).trim() !== ''; });
  if (lines.length < 2) throw new Error('no data');
  var rows = lines.map(function (line) { return line.split('\\t'); });
  var sheet = getSheet_();
  sheet.clear();
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  Logger.log('pushMembersFromTsv ok rows=' + (rows.length - 1));
}
`;

const expr = `(() => {
  const snippet = ${JSON.stringify(fn)};
  const m = monaco.editor.getModels()[0];
  if (!m) return { ok: false, reason: "no-model" };
  let v = m.getValue();
  const marker = "function pushMembersFromTsv";
  const idx = v.indexOf(marker);
  if (idx >= 0) v = v.slice(0, idx).replace(/\\s+$/, "\\n\\n");
  if (!v.endsWith("\\n")) v += "\\n";
  m.setValue(v + "\\n" + snippet);
  return {
    ok: true,
    len: m.getValue().length,
    hasPush: m.getValue().includes("pushMembersFromTsv"),
    dataRows: ${tsv.trim().split(/\r?\n/).length - 1},
  };
})()`;

fs.writeFileSync("scripts/inject-push-tsv.js", expr, "utf8");
console.log("exprKB", (expr.length / 1024).toFixed(1), "fnKB", (fn.length / 1024).toFixed(1));
