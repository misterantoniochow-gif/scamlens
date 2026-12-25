import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze } from "./engine.mjs";
for (let [s, level, key] of [
  ["Hey mom, I broke my phone. Send me $350.", 2, "identity"],
  ["Please reply with your security code.", 2, "code"],
  ["Transfer funds to a safe account.", 2, "redirect"],
  ["Join us for guaranteed profits.", 2, "pitch"],
  ["Click here immediately.", 2, "link"],
  ["I am in a meeting. Buy gift cards.", 2, "pay"],
  ["Claim your prize with a release fee.", 2, "fee"],
  ["Please call me immediately.", 1, "rush"],
  ["Thanks for dinner. See you tomorrow.", 0],
  ["We will never ask you to share your password.", 0],
  ["???", 0],
])
  test(s, () => {
    const r = analyze(s);
    assert.equal(r.level, level);
    if (key) assert.ok(r.found.some((f) => f.key === key));
  });
test("Context without a rule match can prompt review", () => {
  const r = analyze("Grandma I am in trouble please help your daughter");
  assert.equal(r.pattern, "Family impersonation");
  assert.equal(r.found.length, 0);
  assert.equal(r.level, 1);
});
test("Repeated matches retain their original offsets across lines", () => {
  const s = "URGENT! Send me $90.\nUrgent.";
  const r = analyze(s);
  assert.deepEqual(
    r.ranges.map(({ a, b }) => s.slice(a, b)),
    ["URGENT", "Send me $90", "Urgent"],
  );
});
