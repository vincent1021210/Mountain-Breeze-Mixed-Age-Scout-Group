import fs from "fs";

const chunks = JSON.parse(fs.readFileSync("scripts/b64-chunks.json", "utf8"));
chunks.forEach((chunk, i) => {
  const expr = `(() => { window.__B64 = (window.__B64 || "") + ${JSON.stringify(chunk)}; return window.__B64.length; })()`;
  fs.writeFileSync(`scripts/expr-chunk-${i}.js`, expr, "utf8");
});

const finalize = `(() => {
  const b64 = window.__B64 || "";
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const code = new TextDecoder("utf-8").decode(bytes);
  const models = (window.monaco && monaco.editor.getModels()) || [];
  if (!models.length) return { ok: false, reason: "no-model", b64len: b64.length };
  models[0].setValue(code);
  return { ok: true, len: models[0].getValue().length, head: models[0].getValue().slice(0, 60) };
})()`;
fs.writeFileSync("scripts/expr-finalize.js", finalize, "utf8");
console.log("ready", chunks.length);
