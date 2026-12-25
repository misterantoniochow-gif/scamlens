// Rebuild using the unpacked UCI SMS Spam Collection. No message text is exported.
import fs from "node:fs";
import { normalize, vectorize, features, sigmoid, group } from "../sms.mjs";
const rows = fs
  .readFileSync(process.argv[2], "utf8")
  .split(/\r?\n/)
  .filter(Boolean)
  .map((s) => {
    const [label, ...rest] = s.split("\t");
    if (!["ham", "spam"].includes(label))
      throw Error("Expected a tab-separated UCI SMS file");
    const message = rest.join(" ");
    return { message, y: Number(label === "spam"), key: normalize(message) };
  });
const records = [...new Map(rows.map((r) => [r.key, r])).values()];
const train = records.filter((r) => group(r.key) !== 0),
  test = records.filter((r) => group(r.key) === 0);
const df = new Map();
for (let r of train)
  for (let t of features(r.key)) df.set(t, (df.get(t) || 0) + 1);
const model = {
  bias: 0,
  terms: Object.fromEntries(
    [...df]
      .filter(([t, n]) => n >= 5 && !/\d/.test(t))
      .map(([t, n]) => [t, [+Math.log(1 + train.length / n).toFixed(4), 0]]),
  ),
};
const X = train.map((r) => [vectorize(model, r.key), r.y]);
for (let epoch = 0; epoch < 32; epoch++) {
  const rate = 0.34 / Math.sqrt(1 + epoch * 0.15);
  for (let [v, y] of X) {
    const delta = rate * (y ? 1.8 : 1) * (y - sigmoid(model, v));
    model.bias += delta * 0.075;
    for (const [arr, w] of v) arr[1] += w * delta - 0.0001 * arr[1];
  }
}
for (const t of Object.values(model.terms)) t[1] = +t[1].toFixed(4);
model.bias = +model.bias.toFixed(4);
fs.writeFileSync(
  new URL("../weights.mjs", import.meta.url),
  "// Derived from UCI SMS Spam Collection (CC BY 4.0). See evaluation/README.md.\nexport default JSON.parse(" +
    JSON.stringify(JSON.stringify(model)) +
    ")\n",
);
let counts = { tp: 0, fp: 0, tn: 0, fn: 0 };
for (let r of test) {
  const predicted = sigmoid(model, vectorize(model, r.key)) >= 0.65;
  counts[r.y ? (predicted ? "tp" : "fn") : predicted ? "fp" : "tn"]++;
}
console.log({
  raw: rows.length,
  unique: records.length,
  train: train.length,
  test: test.length,
  vocab: df.size,
  ...counts,
});
