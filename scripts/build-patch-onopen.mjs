import fs from "fs";

const full = fs.readFileSync("scripts/Code.gs", "utf8");
const start = full.indexOf("function onOpen");
const end = full.indexOf("function getSpreadsheet_");
if (start < 0 || end < 0) throw new Error("markers not found");
const replacement = full.slice(start, end);
const expr = `(() => {
  const replacement = ${JSON.stringify(replacement)};
  const m = monaco.editor.getModels()[0];
  const old = m.getValue();
  const a = old.indexOf("function onOpen");
  const b = old.indexOf("function getSpreadsheet_");
  if (a < 0 || b < 0) return { ok: false, a, b, len: old.length };
  m.setValue(old.slice(0, a) + replacement + old.slice(b));
  return { ok: true, newLen: m.getValue().length, hasProbe: m.getValue().includes("debugProbeContext") };
})()`;
fs.writeFileSync("scripts/patch-onopen-expr.js", expr, "utf8");
console.log("patch expr bytes", Buffer.byteLength(expr));
