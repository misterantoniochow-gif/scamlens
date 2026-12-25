// Normalize before grouping so repeated templates cannot span the split.
export function normalize(s) {
  return s
    .toLowerCase()
    .replace(/(?:https?:\/\/|www\.)\S+/g, " linktoken ")
    .replace(/[$£€]\s*\d[\d,.]*/g, " moneytoken ")
    .replace(/\d+/g, " numbertoken ")
    .replace(/[^a-z]+/g, " ")
    .trim();
}
export function group(s) {
  let n = 0;
  for (const ch of s) n = (Math.imul(n, 31) + ch.charCodeAt(0)) >>> 0;
  return n % 5;
}
export function features(s) {
  const words = s.split(" ").filter(Boolean);
  return new Set(
    words.flatMap((w, i) => (i ? [w, words[i - 1] + " " + w] : [w])),
  );
}
export function vectorize(model, s) {
  const v = [];
  let norm = 0;
  for (const term of features(s)) {
    if (!Object.hasOwn(model.terms, term)) continue;
    const arr = model.terms[term];
    v.push([arr, arr[0]]);
    norm += arr[0] ** 2;
  }
  for (let a of v) a[1] /= Math.sqrt(norm);
  return v;
}
export function sigmoid(model, v) {
  return (
    1 / (1 + Math.exp(-v.reduce((n, [arr, w]) => n + arr[1] * w, model.bias)))
  );
}
