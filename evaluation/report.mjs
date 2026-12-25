// Evaluate the shipping checker on the same unseen rows, separately from the SMS submodel.
import fs from "node:fs";
import { analyze } from "../engine.mjs";
import { group, normalize } from "../sms.mjs";
const items = new Map();
for (const line of fs
  .readFileSync(process.argv[2], "utf8")
  .split(/\r?\n/)
  .filter(Boolean)) {
  const [label, ...rest] = line.split("\t");
  const text = rest.join(" "),
    key = normalize(text);
  if (group(key) === 0) items.set(key, { text, label });
}
const result = { spam: [0, 0, 0], ham: [0, 0, 0] };
for (const { text, label } of items.values())
  result[label][analyze(text).level]++;
console.table(result);
