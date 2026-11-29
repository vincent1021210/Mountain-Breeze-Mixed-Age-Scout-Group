import fs from "fs";

const chunks = JSON.parse(
  fs.readFileSync("scripts/push-snippet-chunks.json", "utf8")
);

chunks.forEach((c, i) => {
  const expr = `(()=>{window.__PARTS=window.__PARTS||[];window.__PARTS[${i}]=${JSON.stringify(c)};return {i:${i},n:window.__PARTS.filter(Boolean).length,total:${chunks.length}}})()`;
  fs.writeFileSync(`scripts/push-part-${i}.js`, expr);
});

const assemble = `(() => {
  const parts = window.__PARTS || [];
  if (parts.filter(Boolean).length !== ${chunks.length}) {
    return { ok: false, got: parts.filter(Boolean).length, need: ${chunks.length} };
  }
  const b64 = parts.join("");
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const snippet = new TextDecoder("utf-8").decode(bytes);
  const m = monaco.editor.getModels()[0];
  if (!m) return { ok: false, reason: "no-model" };
  let v = m.getValue();
  const marker = "function pushMembersToSheet";
  const idx = v.indexOf(marker);
  if (idx >= 0) v = v.slice(0, idx).replace(/\\s+$/, "\\n\\n");
  if (!v.endsWith("\\n")) v += "\\n";
  m.setValue(v + "\\n" + snippet);
  window.__PARTS = null;
  return {
    ok: true,
    len: m.getValue().length,
    hasPush: m.getValue().includes("pushMembersToSheet"),
    snippetHead: snippet.slice(0, 50),
  };
})()`;
fs.writeFileSync("scripts/push-assemble.js", assemble);
console.log("parts", chunks.length, "assemble", assemble.length);
