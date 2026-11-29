import fs from "fs";

const snippet = fs.readFileSync("scripts/pushMembersToSheet.snippet.gs", "utf8");
const b64 = Buffer.from(snippet, "utf8").toString("base64");
const chunkSize = 3500;
const chunks = [];
for (let i = 0; i < b64.length; i += chunkSize) {
  chunks.push(b64.slice(i, i + chunkSize));
}
fs.writeFileSync("scripts/push-snippet-chunks.json", JSON.stringify(chunks));

chunks.forEach((chunk, i) => {
  const expr = `(() => { window.__PUSH_B64 = (window.__PUSH_B64 || "") + ${JSON.stringify(chunk)}; return window.__PUSH_B64.length; })()`;
  fs.writeFileSync(`scripts/push-expr-${i}.js`, expr);
});

const finalize = `(() => {
  const b64 = window.__PUSH_B64 || "";
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const snippet = new TextDecoder("utf-8").decode(bytes);
  const m = monaco.editor.getModels()[0];
  let v = m.getValue();
  const marker = "function pushMembersToSheet";
  const idx = v.indexOf(marker);
  if (idx >= 0) {
    v = v.slice(0, idx).replace(/\\s+$/, "\\n\\n");
  }
  if (!v.endsWith("\\n")) v += "\\n";
  m.setValue(v + "\\n" + snippet);
  return {
    ok: true,
    len: m.getValue().length,
    hasPush: m.getValue().includes("pushMembersToSheet"),
    b64len: b64.length,
  };
})()`;
fs.writeFileSync("scripts/push-finalize.js", finalize);
console.log("chunks", chunks.length, "b64", b64.length);
