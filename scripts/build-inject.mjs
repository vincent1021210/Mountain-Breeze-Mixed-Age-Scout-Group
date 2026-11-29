import fs from "fs";

const b64 = fs.readFileSync("scripts/code-b64.txt", "utf8");
const expr = `(() => {
  const b64 = ${JSON.stringify(b64)};
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const code = new TextDecoder("utf-8").decode(bytes);
  const models = (window.monaco && monaco.editor.getModels()) || [];
  if (!models.length) {
    return {
      ok: false,
      reason: "no-model",
      keys: Object.keys(window).filter((k) => /monaco|editor/i.test(k)).slice(0, 30),
    };
  }
  models[0].setValue(code);
  return { ok: true, len: models[0].getValue().length, head: models[0].getValue().slice(0, 80) };
})()`;

fs.writeFileSync("scripts/inject-expr.js", expr, "utf8");
console.log("wrote inject-expr.js", expr.length);
