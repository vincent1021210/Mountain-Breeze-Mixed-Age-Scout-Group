import fs from "fs";

const b64 = fs.readFileSync("scripts/code-b64.txt", "utf8");
const chunkSize = 4000;
const chunks = [];
for (let i = 0; i < b64.length; i += chunkSize) {
  chunks.push(b64.slice(i, i + chunkSize));
}
fs.writeFileSync(
  "scripts/b64-chunks.json",
  JSON.stringify(chunks),
  "utf8"
);
console.log("chunks", chunks.length, chunks.map((c) => c.length));
