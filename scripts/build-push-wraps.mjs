import fs from "fs";

const chunks = JSON.parse(
  fs.readFileSync("scripts/push-snippet-chunks.json", "utf8")
);

const wraps = chunks.map((c, i) =>
  i === 0
    ? `(()=>{window.__PUSH_B64=${JSON.stringify(c)};return window.__PUSH_B64.length})()`
    : `(()=>{window.__PUSH_B64=(window.__PUSH_B64||"")+${JSON.stringify(c)};return window.__PUSH_B64.length})()`
);

fs.writeFileSync("scripts/push-wraps.json", JSON.stringify(wraps));
wraps.forEach((w, i) => fs.writeFileSync(`scripts/push-wrap-${i}.js`, w));
console.log("wraps", wraps.length, "sizes", wraps.map((w) => w.length).join(","));
