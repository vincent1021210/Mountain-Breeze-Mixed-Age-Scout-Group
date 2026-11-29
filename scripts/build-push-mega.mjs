import fs from "fs";

const chunks = JSON.parse(
  fs.readFileSync("scripts/push-snippet-chunks.json", "utf8")
);
const n = 4;
const size = Math.ceil(chunks.length / n);

for (let i = 0; i < n; i++) {
  const part = chunks.slice(i * size, (i + 1) * size).join("");
  const expr =
    i === 0
      ? `(() => { window.__PUSH_B64 = ${JSON.stringify(part)}; return window.__PUSH_B64.length; })()`
      : `(() => { window.__PUSH_B64 = (window.__PUSH_B64 || "") + ${JSON.stringify(part)}; return window.__PUSH_B64.length; })()`;
  fs.writeFileSync(`scripts/push-mega-${i}.js`, expr);
  console.log(i, expr.length);
}

const finalize = `(() => {
  const b64 = window.__PUSH_B64 || "";
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const snippet = new TextDecoder("utf-8").decode(bytes);
  const m = monaco.editor.getModels()[0];
  if (!m) return { ok: false, reason: "no-model", b64len: b64.length };
  let v = m.getValue();
  const marker = "function pushMembersToSheet";
  const idx = v.indexOf(marker);
  if (idx >= 0) v = v.slice(0, idx).replace(/\\s+$/, "\\n\\n");
  if (!v.endsWith("\\n")) v += "\\n";
  m.setValue(v + "\\n" + snippet);
  return {
    ok: true,
    len: m.getValue().length,
    hasPush: m.getValue().includes("pushMembersToSheet"),
    b64len: b64.length,
    snippetHead: snippet.slice(0, 40),
  };
})()`;
fs.writeFileSync("scripts/push-finalize.js", finalize);
console.log("finalize", finalize.length);
