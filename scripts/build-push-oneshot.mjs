import fs from "fs";

const chunks = JSON.parse(fs.readFileSync("scripts/push-snippet-chunks.json", "utf8"));

const expr = `(() => {
  const parts = ${JSON.stringify(chunks)};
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
  if (idx >= 0) {
    v = v.slice(0, idx).replace(/\\s+$/, "\\n\\n");
  }
  if (!v.endsWith("\\n")) v += "\\n";
  m.setValue(v + "\\n" + snippet);
  return {
    ok: true,
    len: m.getValue().length,
    hasPush: m.getValue().includes("pushMembersToSheet"),
    membersHint: snippet.includes("replaceAllMembers_"),
  };
})()`;

fs.writeFileSync("scripts/push-oneshot.js", expr, "utf8");
console.log("oneshot len", expr.length);
