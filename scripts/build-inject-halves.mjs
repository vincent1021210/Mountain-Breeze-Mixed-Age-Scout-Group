import fs from "fs";

const expr = fs.readFileSync("scripts/inject-push-tsv.js", "utf8");
const mid = Math.ceil(expr.length / 2);
const a = expr.slice(0, mid);
const b = expr.slice(mid);

fs.writeFileSync(
  "scripts/inject-half-a.js",
  `(()=>{window.__INJECT=${JSON.stringify(a)};return window.__INJECT.length})()`
);
fs.writeFileSync(
  "scripts/inject-half-b.js",
  `(()=>{window.__INJECT=(window.__INJECT||"")+${JSON.stringify(b)}; const r=eval(window.__INJECT); window.__INJECT=null; return r;})()`
);
console.log(
  "a",
  fs.statSync("scripts/inject-half-a.js").size,
  "b",
  fs.statSync("scripts/inject-half-b.js").size
);
