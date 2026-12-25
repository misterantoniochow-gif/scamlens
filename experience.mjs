import { burst, scene, reveal, animate, still } from "./motion.mjs";
import { practice } from "./practice.mjs";
const $ = (id) => document.getElementById(id);
const all = (selector) => document.querySelectorAll(selector);
$("start").onclick = () => {
  // Keep anything the visitor has typed when they return to the top.
  if ($("input").hidden) {
    if ($("samples").querySelector("[aria-pressed=true]")) $("clear").click();
    else $("edit").click();
  }
  $("input").focus({ preventScroll: true });
  $("desk").scrollIntoView();
};
function train(i) {
  $("train").click();
  if (i !== undefined) practice(i);
  $("train").focus({ preventScroll: true });
  scrollTo(0, 0);
}
$("learn").onclick = () => train();
all("#drills button").forEach((b, i) => (b.onclick = () => train(i)));
all(".heroCopy>*").forEach((el, i) => reveal(el, 65 * i));
function stagger(selector, step = 50) {
  Array.from(all(selector))
    .slice(0, 9)
    .forEach((el, i) => reveal(el, step * i));
}
let pulse = -10,
  clock = 0;
$("radar").addEventListener("click", () => {
  if (!still) pulse = clock;
});
$("samples").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (btn) burst(btn, ["#65fcd4", "#2fb69c", "#faf7e4"]);
});
function scan() {
  pulse = still ? -10 : clock;
  stagger("#preview .bubble");
  stagger(".flag", 53);
  reveal($("level"));
  animate(
    $("preview"),
    [
      { boxShadow: "inset 0 0 0 1px #68ffd5" },
      { boxShadow: "inset 0 0 0 1px #68ffd500" },
    ],
    780,
  );
  animate(
    document.querySelector(".gauge"),
    [
      { opacity: 0.4, scale: ".87" },
      { opacity: 1, scale: "1" },
    ],
    450,
  );
}
new MutationObserver(scan).observe($("level"), { childList: true });
new MutationObserver(() => {
  reveal($("feedback"));
  reveal(document.querySelector("#practice .bubble:last-child"));
  stagger(".answer", 65);
}).observe($("practice"), { childList: true });
$("train").addEventListener("click", () => reveal($("practice")));
$("checker").addEventListener("click", () => reveal($("workspace")));
stagger("#preview .bubble");
stagger(".flag");

// Project a curved shield made from discrete light points. The tick is a
// band on the surface so it stays registered as the shield turns.
const canvas = document.querySelector("#radar canvas"),
  ctx = canvas.getContext("2d");
const tau = Math.PI * 2;
function distance(x, y, a, b, c, d) {
  const dx = c - a,
    dy = d - b;
  const u = Math.max(
    0,
    Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy)),
  );
  return Math.hypot(x - a - u * dx, y - b - u * dy);
}
const mesh = [];
for (let row = 0; row <= 78; row++) {
  const v = row / 78,
    w = 0.86 * Math.pow(1 - v ** 3.2, 0.64);
  const n = Math.max(1, Math.round(76 * w));
  for (let k = 0; k <= n; k++) {
    const u = (k / n) * 2 - 1,
      X = w * u,
      Y = -1 + 2 * v + 0.29 * Math.abs(u) ** 1.28 * (1 - v);
    const Z = 0.36 * (1 - X * X) * (1 - Y * Y);
    const tick =
      Math.min(
        distance(X, Y, -0.36, -0.07, -0.12, 0.17),
        distance(X, Y, -0.12, 0.17, 0.36, -0.33),
      ) < 0.079;
    const rim = k === 0 || k === n || row === 0;
    mesh.push({ X, Y, Z, rim, tick, phase: Math.random() * tau });
  }
}
const dust = Array.from({ length: 190 }, () => ({
  a: Math.random() * tau,
  r: 1 + Math.random() * 0.95,
  s: Math.random(),
  v: Math.random() * 0.16 + 0.04,
}));
const hues = ["#21b99f", "#56ffdc", "#c2fff1", "#ffffff"];
scene(
  $("radar"),
  ({ time: t, width, height, x, y, scroll, still }) => {
    clock = t;
    const d = Math.min(2, devicePixelRatio);
    if (
      canvas.width !== Math.round(width * d) ||
      canvas.height !== Math.round(height * d)
    ) {
      canvas.width = Math.round(width * d);
      canvas.height = Math.round(height * d);
    }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const size = Math.min(width / 3.42, height / 2.68);
    const wave = still ? 0 : Math.max(0, 1 - (t - pulse) / 1.4);
    ctx.translate(
      width * 0.5 + x * 7,
      height * (0.5 - scroll * 0.17) + Math.sin(t * 1.5) * 4,
    );
    ctx.scale(size, size);
    const glow = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1.46);
    glow.addColorStop(0, "#18f7c338");
    glow.addColorStop(0.67, "#1af9be12");
    glow.addColorStop(1, "#1af9be00");
    ctx.fillStyle = glow;
    ctx.fillRect(-1.5, -1.5, 3, 3);
    ctx.lineWidth = 1 / size;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(
        0,
        0,
        1.22 + i * 0.23,
        1.17 - i * 0.38,
        (i - 1) * 0.41 + t * 0.025,
        0,
        tau,
      );
      ctx.strokeStyle = "#76f7eb32";
      ctx.setLineDash(i === 1 ? [0.02, 0.04] : []);
      ctx.stroke();
      const a = t * (i === 1 ? -0.65 : 0.42) + i * 2.16 + 0.5;
      ctx.save();
      ctx.rotate((i - 1) * 0.41 + t * 0.025);
      ctx.translate(
        (1.22 + i * 0.23) * Math.cos(a),
        (1.17 - i * 0.38) * Math.sin(a),
      );
      ctx.shadowColor = "#44efbf";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#adfff1";
      ctx.beginPath();
      ctx.arc(0, 0, 0.019, 0, tau);
      ctx.fill();
      ctx.restore();
    }
    ctx.setLineDash([]);
    for (const p of dust) {
      const a = p.a + t * p.v,
        r = p.r + wave * 0.1;
      ctx.globalAlpha = 0.45 + 0.37 * Math.sin(a * 7 + t * 1.7);
      ctx.fillStyle = "#89ffed";
      const s = 0.004 + 0.014 * p.s;
      ctx.fillRect(r * Math.cos(a), r * 0.7 * Math.sin(a), s, s);
    }
    const angle = 0.24 * Math.sin(t * 0.84) - 0.17 + x * 0.57 + scroll * 1.4;
    const pitch = y * 0.34 - 0.08 + 0.06 * Math.sin(t);
    const ca = Math.cos(angle),
      sa = Math.sin(angle),
      cp = Math.cos(pitch),
      sp = Math.sin(pitch);
    const line = wave ? 1.1 - 2.2 * wave : Math.sin(t * 1.33) * 1.12;
    // Only scatter the shield, never the UI or the user's text.
    const spread = still
      ? 0
      : Math.max(0, 1 - t / 1.1) ** 3 * 2.4 +
        scroll ** 2 * 1.9 +
        0.26 * wave ** 4;
    for (const p of mesh) {
      const X = p.X * ca + p.Z * sa,
        Z = p.Z * ca - p.X * sa,
        Y = p.Y * cp - Z * sp;
      const perspective = 4 / (4 - (Z * cp + p.Y * sp));
      const radius =
        spread * (0.15 + Math.abs(p.X) * 0.5 + Math.abs(p.Y) * 0.35);
      const px = X * perspective + radius * Math.sin(p.phase),
        py = Y * perspective + radius * Math.cos(p.phase);
      const shine = Math.max(0, 1 - Math.abs(py - line) * 6);
      const light =
        0.44 +
        0.19 * Math.cos(p.phase + t) +
        0.17 * Math.sin(t * 2 + p.X * 6 + p.Y * 3) +
        shine * 0.7;
      ctx.globalAlpha = p.tick || p.rim ? 1 : Math.min(1, light + 0.15);
      ctx.fillStyle =
        hues[p.tick ? 3 : p.rim || shine > 0.74 ? 2 : light > 0.28 ? 1 : 0];
      const r =
        (p.tick ? 0.014 : p.rim ? 0.013 : 0.006 + light * 0.003) * perspective;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, tau);
      ctx.fill();
    }
    ctx.globalAlpha = 0.8 * (1 - Math.min(1, Math.abs(line) ** 6));
    const beam = ctx.createLinearGradient(-1.35, 0, 1.35, 0);
    beam.addColorStop(0, "#55ffd100");
    beam.addColorStop(0.5, "#9fffee");
    beam.addColorStop(1, "#55ffd100");
    ctx.fillStyle = beam;
    ctx.shadowColor = "#30ffb4";
    ctx.shadowBlur = 10;
    ctx.fillRect(-1.35, line, 2.7, 0.01);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  },
  30,
);
