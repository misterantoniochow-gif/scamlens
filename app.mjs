import { analyze } from "./engine.mjs";
const $ = (id) => document.getElementById(id);
const examples = {
  "Prize scam":
    "Congratulations! You’ve been selected to receive $5,000 in our holiday giveaway.\n\nPay a processing fee of $50 within 10 minutes to release your funds.",
  Family:
    "Hey Mom, I dropped my phone. This is a borrowed one so I can’t call.\n\nCould you send me $450 for rent? I’ll pay you back tomorrow.",
  Bank: "Bank security alert. We noticed unusual activity on your debit card. Reply with your verification code immediately to stop the transaction.",
  Investment:
    "Join our private crypto trading group. Guaranteed 30% returns every week. Deposit Bitcoin to get started.",
  Everyday:
    "Thanks for picking up groceries! I sent my half of the bill. See you at dinner tomorrow.",
};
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
function editing() {
  $("input").hidden = $("count").hidden = false;
  $("preview").hidden = $("edit").hidden = true;
  $("label").textContent = "Your message";
  $("scan").textContent = "Analyze message →";
  $("level").textContent = "Ready to scan";
  $("summary").textContent = "Paste text or add an image";
  $("pointer").style.display = "none";
  $("pattern").textContent = "Your findings will appear here.";
  $("findings").replaceChildren();
  $("next").textContent =
    "Remove private details before scanning. Check extracted text for reading errors.";
  $("count").textContent = $("input").value.length + " / 12000";
  $("input").focus({ preventScroll: true });
}
function focusEvidence(n, scroll) {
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
  if (scroll && matchMedia("(max-width:780px)").matches)
    $("left").scrollIntoView();
}
function renderEvidence(s, ranges) {
  let p = $("preview");
  p.replaceChildren();
  // Split overlapping matches into disjoint pieces so no input is lost.
  const points = [
    ...new Set([0, s.length, ...ranges.flatMap((r) => [r.a, r.b])]),
  ].sort((a, b) => a - b);
  let active = [],
    idx = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    active = active.filter((r) => r.b > a);
    while (idx < ranges.length && ranges[idx].a <= a)
      active.push(ranges[idx++]);
    if (!active.length) {
      p.append(s.slice(a, b));
      continue;
    }
    let m = document.createElement("mark");
    m.textContent = s.slice(a, b);
    m.dataset.ids = active.map((r) => r.n).join(",");
    p.append(m);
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
  if (!s.trim()) {
    $("status").textContent = "Enter a message first.";
    return;
  }
  version++;
  $("status").textContent = "";
  $("preview").hidden = $("edit").hidden = false;
  $("input").hidden = $("count").hidden = true;
  $("label").textContent = sample
    ? "Sample message"
    : lines.length
      ? "Screenshot & extracted text"
      : "Your message";
  $("scan").textContent = "Check my own message →";
  const { found, ranges, pattern, level, next } = analyze(s);
  renderEvidence(s, ranges);
  $("level").textContent = [
    "No clear signals",
    "Review carefully",
    "High concern",
  ][level];
  $("summary").textContent =
    found.length +
    " warning sign" +
    (found.length === 1 ? "" : "s") +
    " detected";
  $("pointer").style.display = "";
  $("pointer").style.transform = "rotate(" + [-62, 0, 62][level] + "deg)";
  $("pattern").innerHTML = "Closest model match &nbsp; <b></b>";
  $("pattern").lastChild.textContent = pattern || "Inconclusive";
  $("findings").replaceChildren();
  found.forEach(({ title, desc }, j) => {
    let el = document.createElement("button");
    el.className = "flag";
    el.innerHTML =
      "<span>" +
      (j + 1) +
      "</span><div><b>" +
      title +
      "</b><p>" +
      desc +
      "</p></div>";
    el.title = "Locate in message";
    el.onmouseenter = () => focusEvidence(j + 1);
    el.onmouseleave = () => focusEvidence(0);
    el.onclick = () => focusEvidence(j + 1, true);
    $("findings").append(el);
  });
  $("next").textContent = next;
  if (scroll && matchMedia("(max-width:780px)").matches)
    $("analysis").scrollIntoView();
}
for (const [name, s] of Object.entries(examples)) {
  const b = document.createElement("button");
  b.textContent = name;
  b.onclick = () => {
    reset();
    sample = name;
    b.setAttribute("aria-pressed", "true");
    $("input").value = s;
    show(true);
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
$("scan").onclick = () => ($("input").hidden ? $("clear").click() : show(true));
$("input").oninput = () => {
  version++;
  $("status").textContent = "";
  $("count").textContent = $("input").value.length + " / 12000";
};
for (let id of ["about", "help"])
  $(id).onclick = () => {
    $("how").hidden = id === "help";
    $("recovery").hidden = id === "about";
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
  const f = e.clipboardData.files[0];
  if (f) {
    e.preventDefault();
    read(f);
  } else if ($("input").hidden && !$("modal").open) {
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
  if (!f || busy) return;
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(f.type) ||
    f.size > 12000000
  ) {
    $("status").textContent = "Choose a PNG, JPEG or WebP under 12 MB.";
    return;
  }
  $("clear").click();
  const id = version;
  let worker, timeout;
  busy = true;
  $("upload").disabled = true;
  try {
    $("status").textContent = "Loading English reader on this device…";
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
      worker = await window.Tesseract.createWorker("eng", 1, {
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
    if (!extracted.length) throw Error();
    lines = extracted;
    const img = new Image();
    img.alt = "Screenshot with flagged lines outlined";
    img.src = c.toDataURL();
    $("photo").append(document.createElement("div"));
    $("photo").firstChild.append(img);
    $("input").value = lines.map((l) => l.text).join("\n");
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
$("samples").firstChild.click();
window.scrollTo(0, 0);
