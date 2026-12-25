// Cache only this project's fixed assets. No input, history or uploads.
const prefix = "scamlens-" + self.registration.scope + "-";
const version = prefix + "3.0.0";
const paths = [
  "./",
  "index.html",
  "style.css",
  "experience.css",
  "experience.mjs",
  "motion.mjs",
  "vendor/body.woff2",
  "vendor/head.woff2",
  "logo.svg",
  "app.mjs",
  "engine.mjs",
  "scenarios.mjs",
  "languages.mjs",
  "practice.mjs",
  "weights.mjs",
  "sms.mjs",
  "vendor/tesseract.min.js",
  "vendor/worker.min.js",
  "vendor/tesseract-core-lstm.wasm.js",
  "vendor/eng.traineddata",
  "vendor/chi_sim.traineddata",
  "vendor/spa.traineddata",
  "examples/bank.png",
];
const urls = paths.map((p) => new URL(p, self.registration.scope).href);
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      await cache.addAll(
        urls.map((url) => new Request(url, { cache: "reload" })),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== version) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  u.search = "";
  if (e.request.method !== "GET" || !urls.includes(u.href)) return;
  e.respondWith(
    (async () =>
      (await (await caches.open(version)).match(u.href)) || fetch(e.request))(),
  );
});
