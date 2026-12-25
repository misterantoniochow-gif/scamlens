const html = document.documentElement;
const quiet = matchMedia("(prefers-reduced-motion: reduce)");
const toggle = document.getElementById("motion");
export let still = quiet.matches;
function mode(value) {
  still = value;
  html.classList.toggle("still", still);
  toggle.title = still ? "Play animations" : "Pause animations";
  toggle.setAttribute("aria-label", toggle.title);
  toggle.innerHTML = still
    ? '<svg viewBox="0 0 24 24"><path d="M8 4L20 12L8 20Z"/></svg>'
    : '<svg viewBox="0 0 24 24"><path d="M8 6v12m8-12v12"/></svg>';
  if (still) for (const a of document.getAnimations()) a.cancel();
  window.dispatchEvent(new Event("motionchange"));
}
toggle.onclick = () => mode(!still);
quiet.addEventListener("change", (e) => mode(e.matches));
mode(still);
export function animate(el, frames, duration = 470, delay = 0) {
  if (!el || still || !el.animate) return;
  return el.animate(frames, {
    duration,
    delay,
    easing: "cubic-bezier(.21,.78,.27,1)",
    fill: "backwards",
  });
}
export function reveal(el, delay = 0) {
  animate(
    el,
    [
      { opacity: 0, transform: "translateY(22px) scale(.987)" },
      { opacity: 1, transform: "none" },
    ],
    550,
    delay,
  );
}
const visible = new IntersectionObserver(
  (entries) => {
    for (const e of entries)
      if (e.isIntersecting) {
        reveal(e.target);
        visible.unobserve(e.target);
      }
  },
  { threshold: 0.07 },
);
for (const el of document.querySelectorAll("[data-reveal]"))
  visible.observe(el);
const progress = document.createElement("div");
progress.id = "progress";
document.body.append(progress);
function onScroll() {
  if (still) return;
  progress.style.transform =
    "scaleX(" +
    Math.min(1, scrollY / Math.max(1, html.scrollHeight - innerHeight)) +
    ")";
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("motionchange", onScroll);
new ResizeObserver(onScroll).observe(document.body);
onScroll();
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b === toggle || still || !b.isConnected) return;
  animate(
    b,
    [{ scale: ".96" }, { scale: "1.02", offset: 0.45 }, { scale: "1" }],
    320,
  );
});
// Stop the hero loop when it leaves the viewport. A paused page still redraws on resize.
export function scene(el, render, fps = 36) {
  let present = true,
    frame = 0,
    last = 0,
    elapsed = 0,
    mouseX = 0,
    mouseY = 0,
    x = 0,
    y = 0;
  const paint = () => {
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) return;
    x += (mouseX - x) * 0.11;
    y += (mouseY - y) * 0.11;
    render({
      width: box.width,
      height: box.height,
      time: elapsed,
      x: still ? 0 : x,
      y: still ? 0 : y,
      scroll: still ? 0 : Math.min(1, Math.max(0, -box.top / box.height)),
      still,
    });
  };
  function tick(t) {
    frame = 0;
    if (!present || document.hidden || still) return;
    if (t - last >= 1000 / fps - 1) {
      elapsed += Math.min(0.06, (t - last) / 1000);
      last = t;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    last = performance.now();
    if (present && !document.hidden) {
      paint();
      if (!still) frame = requestAnimationFrame(tick);
    }
  }
  new IntersectionObserver(([e]) => {
    present = e.isIntersecting;
    refresh();
  }).observe(el);
  new ResizeObserver(refresh).observe(el);
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("motionchange", refresh);
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    mouseX = (2 * (e.clientX - r.left)) / r.width - 1;
    mouseY = (2 * (e.clientY - r.top)) / r.height - 1;
  });
  el.addEventListener("pointerleave", () => {
    mouseX = mouseY = 0;
  });
  refresh();
  return refresh;
}

// A short burst follows an intentional action, with no idle particle loop.
export function burst(el, colors) {
  if (still || !el.animate) return;
  const box = el.getBoundingClientRect();
  if (box.top > innerHeight || box.bottom < 0) return;
  for (let i = 0; i < 18; i++) {
    const point = document.createElement("i");
    point.setAttribute("aria-hidden", "true");
    point.className = "spark";
    point.style.left = box.left + box.width / 2 + "px";
    point.style.top = box.top + box.height / 2 + "px";
    point.style.background = colors[i % colors.length];
    document.body.append(point);
    const a = i * 2.4,
      dist = 40 + Math.random() * 36;
    const dx = Math.cos(a) * (dist + 0.42 * box.width),
      dy = Math.sin(a) * (dist + 0.48 * box.height);
    const effect = animate(
      point,
      [
        { transform: "scale(0)" },
        {
          transform:
            "translate(" + dx * 0.67 + "px," + dy * 0.72 + "px) scale(1.15)",
          opacity: 1,
          offset: 0.3,
        },
        {
          transform: "translate(" + dx + "px," + dy + "px) scale(.3)",
          opacity: 0,
        },
      ],
      550 + Math.random() * 230,
    );
    effect.onfinish = effect.oncancel = () => point.remove();
  }
}
