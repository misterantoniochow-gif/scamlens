import { analyze } from "./engine.mjs";
const $ = (id) => document.getElementById(id);
import { examples } from "./scenarios.mjs";
import { practice } from "./practice.mjs";
let version = 0,
  lines = [],
  sample = "";
function reset() {
  version++;
  lines = [];
  sample = "";
  $("photo").replaceChildren();
  $("status").textContent = "";
  $("file").value = "";
  for (let b of $("samples").children) b.setAttribute("aria-pressed", "false");
}
function displayResults(visible) {
  for (const id of ["analysis", "resultTitle", "resultHeader", "preview"])
    $(id).hidden = !visible;
  for (const id of ["welcome", "compose", "privateNote"])
    $(id).hidden = visible;
  $("workspace").classList.toggle("results", visible);
  $("hint").hidden = visible || !$("input").value.includes("\n");
}
function updateCount() {
  const value = $("input").value;
  $("counter").hidden = !value;
  $("count").textContent = value.length.toLocaleString("en-US") + " / 12,000";
  $("hint").hidden = !value.includes("\n");
}
function editing(focus = true) {
  displayResults(false);
  $("preview").replaceChildren();
  $("findings").replaceChildren();
  updateCount();
  if (focus) $("input").focus();
}
// Moving back to the message can fire mouseleave immediately on phones.
// Keep a selected cue highlighted after hover or keyboard focus ends.
let selectedCue = 0;
function focusEvidence(n, scroll) {
  if (scroll) {
    selectedCue = n;
    Array.from($("findings").children).forEach((b, i) =>
      b.setAttribute("aria-pressed", String(i + 1 === n)),
    );
  }
  if (!n) n = selectedCue;

  for (let parent of [$("preview"), $("photo")]) {
    let first;
    for (const el of parent.querySelectorAll("[data-ids]")) {
      const hit = el.dataset.ids.split(",").includes(String(n));
      el.classList.toggle("hot", hit);
      if (hit && !first) first = el;
    }
    if (scroll && first)
      parent.scrollTop =
        first.getBoundingClientRect().top -
        parent.getBoundingClientRect().top +
        parent.scrollTop -
        parent.clientHeight / 3;
  }
  if (scroll && matchMedia("(max-width:830px)").matches)
    $("left").scrollIntoView();
}

function renderEvidence(s, ranges, messages) {
  selectedCue = 0;
  const p = $("preview");
  p.replaceChildren();
  for (let { text, start, me, sender } of messages) {
    const bubble = document.createElement("div");
    bubble.className = "bubble" + (me ? " me" : "");
    if (sender) {
      const b = document.createElement("strong");
      b.textContent = sender;
      bubble.append(b);
    }
    const local = ranges.filter(
      (r) => r.a >= start && r.a < start + text.length,
    );
    const points = [
      ...new Set([
        start,
        start + text.length,
        ...local.flatMap((r) => [r.a, r.b]),
      ]),
    ].sort((a, b) => a - b);
    for (let k = 1; k < points.length; k++) {
      const a = points[k - 1],
        b = points[k],
        hits = local.filter((r) => r.a <= a && a < r.b);
      if (!hits.length) {
        bubble.append(s.slice(a, b));
        continue;
      }
      const m = document.createElement("mark");
      m.textContent = s.slice(a, b);
      m.dataset.ids = hits.map((r) => r.n).join(",");
      bubble.append(m);
    }
    p.append(bubble);
  }
  p.scrollTop = 0;
  let offset = 0;
  for (let l of lines) {
    let hits = ranges.filter(
      (r) => r.b > offset && r.a < offset + l.text.length,
    );
    if (hits.length) {
      let i = document.createElement("i"),
        { x0, y0, x1, y1 } = l.bbox;
      i.dataset.ids = hits.map((r) => r.n).join(",");
      i.style.cssText =
        "left:" +
        (100 * x0) / l.w +
        "%;top:" +
        (100 * y0) / l.h +
        "%;width:" +
        (100 * (x1 - x0)) / l.w +
        "%;height:" +
        (100 * (y1 - y0)) / l.h +
        "%";
      $("photo").firstChild.append(i);
    }
    offset += l.text.length + 1;
  }
}
function show(scroll = false) {
  let s = $("input").value;
  if (s.length > 12000 || s.split("\n").length > 500) {
    $("status").textContent =
      "Please check up to 12,000 characters and 500 lines at a time.";
    return;
  }
  if (!s.trim()) {
    $("status").textContent = "Enter a message first.";
    return;
  }
  version++;

  $("status").textContent = "";

  $("label").textContent = sample
    ? "Sample conversation"
    : lines.length
      ? "Screenshot & extracted text"
      : "Your message or chat";

  const { found, ranges, pattern, level, next, messages, sms } = analyze(s, {
    image: lines.length > 0,
  });
  if (!messages.some((m) => !m.me && m.text.trim())) {
    $("status").textContent = "Add at least one incoming message.";
    editing();
    return;
  }
  displayResults(true);
  renderEvidence(s, ranges, messages);
  $("analysis").dataset.level = level;
  $("timeline").hidden = !found.length;
  $("findings").scrollTop = 0;
  $("level").textContent = [
    "No clear signals",
    "Review carefully",
    "High concern",
  ][level];
  $("summary").textContent =
    (lines.length
      ? "Screenshot"
      : messages.length + " message" + (messages.length === 1 ? "" : "s")) +
    " · " +
    found.length +
    " cue" +
    (found.length === 1 ? "" : "s");
  $("pointer").style.display = "";
  $("pointer").style.transform = "rotate(" + [-62, 0, 62][level] + "deg)";
  $("pattern").innerHTML = "Pattern &nbsp; <b></b>";
  $("pattern").lastChild.textContent =
    [
      pattern === "Routine conversation" && level > 0 ? null : pattern,
      sms ? "SMS spam cues" : null,
    ]
      .filter(Boolean)
      .join(" · ") || "Inconclusive";
  $("findings").replaceChildren();
  found.forEach(({ title, desc, i }, j) => {
    const el = document.createElement("button");
    el.className = "flag";
    el.setAttribute("aria-pressed", "false");
    el.innerHTML =
      "<span>" +
      (j + 1) +
      "</span><div><b>" +
      title +
      "</b><small>" +
      (messages.length > 1 ? "Message " + (i + 1) : "Cue " + (j + 1)) +
      "</small><p>" +
      desc +
      "</p></div>";
    el.title = "Locate in message";
    el.onmouseenter = () => focusEvidence(j + 1);
    el.onmouseleave = () => focusEvidence(0);
    el.onfocus = () => focusEvidence(j + 1);
    el.onblur = () => focusEvidence(0);
    el.onclick = () => focusEvidence(j + 1, true);
    $("findings").append(el);
  });
  $("next").textContent = next;
  if (!$("workspace").hidden) {
    if (scroll && matchMedia("(max-width:830px)").matches)
      $("analysis").scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
    $("analysis").focus({ preventScroll: true });
  }
}
for (const [name, s] of Object.entries(examples)) {
  const b = document.createElement("button");
  b.textContent = name;
  b.onclick = () => {
    $("picker").close();
    reset();
    sample = name;
    b.setAttribute("aria-pressed", "true");
    $("input").value = s;
    show(false);
  };
  $("samples").append(b);
}
$("clear").onclick = () => {
  reset();
  $("input").value = "";
  editing();
};
$("edit").onclick = () => {
  reset();
  editing();
};
$("scan").onclick = () => show(true);
$("newCheck").onclick = () => $("clear").click();
$("examples").onclick = () => $("picker").showModal();
$("input").onkeydown = (e) => {
  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
    e.preventDefault();
    show(true);
  }
};
$("input").oninput = () => {
  version++;
  $("status").textContent = "";
  updateCount();
};
for (let id of ["about", "help", "privacy"])
  $(id).onclick = () => {
    $("offline").hidden = id !== "privacy";
    $("how").hidden = id !== "about";
    $("recovery").hidden = id !== "help";
    $("modal").showModal();
  };
$("upload").onclick = () => $("file").click();
$("file").onchange = () => read($("file").files[0]);
document.ondragover = (e) => e.preventDefault();
document.ondrop = (e) => {
  e.preventDefault();
  read(e.dataTransfer.files[0]);
};
document.onpaste = (e) => {
  if (!$("practice").hidden || document.querySelector("dialog[open]")) return;
  const f = e.clipboardData.files[0];
  if (f) {
    e.preventDefault();
    read(f);
  } else if (
    e.target !== $("input") &&
    ($("compose").hidden || !$("input").value)
  ) {
    const t = e.clipboardData.getData("text/plain");
    if (t) {
      e.preventDefault();
      $("clear").click();
      $("input").value = t;
      $("input").oninput();
    }
  }
};
let busy = false;
async function read(f) {
  if (
    !f ||
    busy ||
    !$("practice").hidden ||
    document.querySelector("dialog[open]")
  )
    return;
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(f.type) ||
    f.size > 12000000
  ) {
    $("status").textContent = "Choose a PNG, JPEG or WebP under 12 MB.";
    return;
  }
  reset();
  $("input").value = "";
  editing(false);
  const id = version;
  let worker, timeout;
  busy = true;
  $("upload").disabled = true;
  try {
    $("status").textContent = "Loading image reader on this device…";
    const pic = await createImageBitmap(f),
      c = document.createElement("canvas"),
      scale = Math.min(2, 2400 / Math.max(pic.width, pic.height));
    c.width = pic.width * scale;
    c.height = pic.height * scale;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(pic, 0, 0, c.width, c.height);
    pic.close();
    const root = new URL("vendor/", location.href).href;
    if (!window.Tesseract)
      await new Promise((resolve, reject) => {
        let script = document.createElement("script");
        script.src = root + "tesseract.min.js";
        script.onload = resolve;
        script.onerror = reject;
        document.head.append(script);
      });
    const run = async () => {
      worker = await window.Tesseract.createWorker($("language").value, 1, {
        workerPath: root + "worker.min.js",
        corePath: root + "tesseract-core-lstm.wasm.js",
        langPath: root.slice(0, -1),
        gzip: false,
        cacheMethod: "none",
        workerBlobURL: false,
        logger: (m) => {
          if (version === id && m.status === "recognizing text")
            $("status").textContent =
              "Reading image · " + Math.round(100 * m.progress) + "%";
        },
      });
      if (version !== id) {
        await worker.terminate();
        return;
      }
      return worker.recognize(c, {}, { text: true, blocks: true });
    };
    const result = await Promise.race([
      run(),
      new Promise((_, reject) => {
        timeout = setTimeout(reject, 60000);
      }),
    ]);
    if (id !== version) return;
    const data = result.data;
    const extracted = (data.blocks || [])
      .flatMap((b) => b.paragraphs.flatMap((p) => p.lines))
      .map((l) => ({
        text: l.text.trim(),
        bbox: l.bbox,
        w: c.width,
        h: c.height,
      }))
      .filter((l) => l.text);
    if (!extracted.length || extracted.length > 500 || data.text.length > 12000)
      throw Error();
    lines = extracted;
    const img = new Image();
    img.alt = "Screenshot with flagged lines outlined";
    img.src = c.toDataURL();
    $("photo").append(document.createElement("div"));
    $("photo").firstChild.append(img);
    $("input").value = lines.map((l) => l.text).join("\n");
    updateCount();
    show(true);
    $("status").textContent =
      "Check the extracted text for errors before relying on this result.";
  } catch {
    if (id === version) {
      version++;
      $("status").textContent =
        "Couldn’t read this image. Try a clearer crop or paste the text.";
    }
  } finally {
    clearTimeout(timeout);
    worker?.terminate();
    busy = false;
    $("upload").disabled = false;
  }
}
editing(false);
const motion = $("motion");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
function setMotion(paused) {
  document.documentElement.classList.toggle("still", paused);
  document.documentElement.classList.toggle("motion-on", !paused);
  motion.textContent = paused ? "Enable animations" : "Pause animations";
}
setMotion(reduce.matches);
reduce.addEventListener("change", () => setMotion(reduce.matches));
motion.onclick = () =>
  setMotion(!document.documentElement.classList.contains("still"));

let started = false;
for (let id of ["train", "checker"])
  $(id).onclick = () => {
    const sim = id === "train" && $("practice").hidden;
    $("train").textContent = sim ? "Back to checker" : "Practice";
    if (!sim && !$("workspace").hidden && !$("compose").hidden)
      $("input").focus({ preventScroll: true });
    if (!sim && !$("workspace").hidden && $("compose").hidden)
      $("edit").click();
    $("train").setAttribute("aria-pressed", String(sim));
    $("checker").setAttribute("aria-pressed", String(!sim));
    $("workspace").hidden = sim;
    $("practice").hidden = !sim;
    if (sim && !started) {
      practice();
      started = true;
    }
  };
let ready = false;
function network() {
  $("connection").textContent = ready
    ? navigator.onLine
      ? "Offline ready"
      : "Offline mode"
    : "On device";
  $("dot").classList.toggle("ready", ready);
  if (ready)
    $("cacheState").textContent = navigator.onLine
      ? "Offline files ready"
      : "Offline · scanning available";
}
window.addEventListener("online", network);
window.addEventListener("offline", network);
async function cacheApp() {
  const fallback = () =>
    ($("cacheState").textContent =
      "Offline files unavailable. Stay connected and reload to retry.");
  if (!("serviceWorker" in navigator)) {
    fallback();
    return;
  }
  const timeout = setTimeout(fallback, 45000);
  try {
    await navigator.serviceWorker.register("./sw.js");
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise((resolve) =>
        navigator.serviceWorker.addEventListener("controllerchange", resolve, {
          once: true,
        }),
      );
    clearTimeout(timeout);
    ready = true;
    network();
  } catch {
    fallback();
  }
}
cacheApp();
