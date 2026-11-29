import fs from "fs";

const csv = fs.readFileSync("members-db-seed.csv", "utf8").replace(/^\uFEFF/, "");

function parseLine(l) {
  const out = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < l.length; i++) {
    const c = l[i];
    if (q) {
      if (c === '"' && l[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") {
      out.push(cur);
      cur = "";
    } else cur += c;
  }
  out.push(cur);
  return out;
}

const tsv = csv
  .split(/\r?\n/)
  .filter((l) => l.length)
  .map((l) => parseLine(l).join("\t"))
  .join("\r\n");

fs.writeFileSync("members-db-seed.tsv", tsv, "utf8");
console.log("tsv lines", tsv.split(/\r?\n/).length);
