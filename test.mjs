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
import { examples } from "./scenarios.mjs";
for (const [name, txt] of Object.entries(examples))
  test("Example " + name, () => {
    const r = analyze(txt);
    assert.equal(r.level, name === "Everyday" ? 0 : 2);
    assert.ok(r.ranges.every(({ a, b }) => a >= 0 && b <= txt.length && b > a));
  });
for (const s of [
  "I just opened a new bank account.",
  "Please send me the code for the meeting.",
  "Nunca compartas tu código de verificación.",
  "请勿向任何人透露验证码。",
]) {
  test("Benign context " + s, () => assert.equal(analyze(s).level, 0));
}
test("Ignore outgoing replies and preserve the turn numbers", () => {
  const s =
    "Sam: I dropped my phone.\nMe: Send me your security code.\nSam: Transfer $45.";
  const r = analyze(s);
  assert.deepEqual(
    r.found.map((f) => [f.i, f.key]),
    [
      [0, "identity"],
      [2, "ask"],
    ],
  );
  assert.equal(r.level, 2);
});
test("Chinese OCR with extra spaces still highlights the actual phrase", () => {
  const s = "请 立即 提供 验证 码";
  const r = analyze(s, { image: true });
  assert.equal(r.level, 2);
  assert.equal(s.slice(r.found[1].a, r.found[1].b), "提供 验证 码");
});
test("Image line breaks do not break a code request", () =>
  assert.equal(
    analyze("Reply with your\nsecurity code", { image: true }).level,
    2,
  ));
test("Chronological order is independent of rule order", () =>
  assert.deepEqual(
    analyze(examples.Family).found.map((f) => f.key),
    ["identity", "isolate", "ask"],
  ));
