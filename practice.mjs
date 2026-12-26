import { cases } from "./scenarios.mjs";
const root = document.getElementById("practice");
let current = 0,
  history = [];
export function practice(n = 0) {
  current = n;
  history = [];
  render();
}
function render() {
  const c = cases[current],
    i = history.length;
  const score = history.filter((v, j) => v === c.rounds[j][2]).length;
  const done = i === c.rounds.length;
  root.innerHTML = `<div class="intro"><div><h1>What would <em>you do?</em></h1><p>Test your instincts. All replies are simulated and stay on your device.</p></div></div>
 <div class="row scenarios">${cases.map(({ name }, j) => `<button aria-pressed="${current === j}">${name}</button>`).join("")}</div>
 <div class="grid"><section class="paper"><div class="row spread"><h2>${c.from}</h2><small>SIMULATION</small></div><div class="thread">${c.rounds
   .slice(0, i + 1)
   .map(
     ([msg, answers], j) =>
       `<div class="bubble">${msg}</div>${j < i ? `<div class="bubble me">${answers[history[j]]}</div>` : ""}`,
   )
   .join("")}</div></section>
 <section class="paper" id="coach"><div class="practiceBanner"><div><div class="eyebrow">${done ? "ROUND COMPLETE" : "DECISION " + (i + 1) + " / 3"}</div><h2>${done ? score + " of 3 safer choices" : "Choose your response"}</h2></div><div class="steps">${c.rounds.map((r, j) => `<i class="${j >= i ? "pending" : history[j] === r[2] ? "yes" : "no"}"></i>`).join("")}</div></div>
 <div class="body"><div aria-live="polite" id="feedback" tabindex="-1">${i ? `<b>${history[i - 1] === c.rounds[i - 1][2] ? "Good call" : "What to watch for"}</b><p>${c.rounds[i - 1][3]}</p>` : "<b>Read the first message</b><p>Choose a response to see the next message and get feedback on your decision.</p>"}</div>
 ${done ? `<button class="primary" id="again">Next scenario →</button><button id="retry">Play again</button>` : `<p class="prompt">${c.rounds[i][0]}</p>` + c.rounds[i][1].map((x, j) => `<button class="answer"><b>${j ? "B" : "A"}</b>${x}</button>`).join("")}</div></section></div>`;
  root
    .querySelectorAll(".scenarios button")
    .forEach((b, j) => (b.onclick = () => practice(j)));
  root.querySelectorAll(".answer").forEach(
    (b, j) =>
      (b.onclick = () => {
        history.push(j);
        render();
        root.querySelector("#feedback").focus();
      }),
  );
  if (done) {
    root.querySelector("#again").onclick = () =>
      practice((current + 1) % cases.length);
    root.querySelector("#retry").onclick = () => practice(current);
  }
  const t = root.querySelector(".thread");
  t.scrollTop = t.scrollHeight;
}
