// Explanatory models of the projects. Timings are illustrative.
const ice = getComputedStyle(document.documentElement)
  .getPropertyValue("--accent")
  .trim();

function label(ctx, text, x, y, colour = "#fff") {
  ctx.fillStyle = colour;
  ctx.font = "24px monospace";
  ctx.textAlign = "center";
  ctx.fillText(text, x, y);
}

function display(ctx, progress) {
  const rows = Math.floor(progress * 240);
  ctx.strokeStyle = ice;
  ctx.strokeRect(232, 24, 256, 192);
  ctx.save();
  ctx.translate(232, 24);
  ctx.scale(0.8, 0.8);
  ctx.beginPath();
  ctx.rect(0, 0, 320, rows);
  ctx.clip();
  ctx.fillStyle = "#0a2335";
  ctx.fillRect(0, 0, 320, 240);
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(224, 74, 35, 0, 2 * Math.PI);
  ctx.fill();
  for (let x = 0; x < 320; x += 2) {
    const y = Math.floor(
      128 + Math.sin(x * 0.036) * 22 + Math.cos(x * 0.09) * 6,
    );
    ctx.fillStyle = ice;
    ctx.fillRect(x, y, 2, 240 - y);
    ctx.fillStyle = "#164363";
    ctx.fillRect(x, 167 + Math.round(Math.cos(x * 0.028) * 19), 2, 95);
  }
  ctx.restore();
  ctx.fillStyle = ice;
  ctx.fillRect(232, 24 + rows * 0.8, 256, 2);
  return rows + " / 240 rows · " + rows * 640 + " bytes";
}

function fifo(ctx, progress) {
  ctx.lineWidth = 2;
  const step = Math.floor(progress * 9);
  const items = "ABCD".slice(Math.max(0, step - 5), Math.min(4, step));
  for (let i = 0; i < 4; i++) {
    const x = 112 + i * 128;
    ctx.strokeStyle = ice;
    ctx.strokeRect(x, 45, 110, 94);
    if (items[i]) {
      ctx.fillStyle = ice;
      ctx.fillRect(x, 45, 110, 94);
      label(ctx, items[i], x + 55, 101, "black");
    }
  }
  label(ctx, items.length + " / 4 slots used", 360, 194);
  if (step === 5) return "Full · write E rejected";
  if (step > 5)
    return "Read " + "ABCD"[step - 6] + (step === 9 ? " · empty" : "");
  return step ? "Write " + items.at(-1) : "Empty queue";
}

function zeos(ctx, progress) {
  const states = [
    ["running", "ready", "ready"],
    ["blocked", "running", "ready"],
    ["blocked", "ready", "running"],
    ["ready", "running", "ready"],
    ["running", "ready", "ready"],
  ];
  const step = Math.floor(progress * 4);
  states[step].forEach((state, i) => {
    const x = 36 + i * 220;
    const active = state === "running";
    ctx.fillStyle = active ? ice : "#102535";
    ctx.fillRect(x, 46, 204, 138);
    label(ctx, "PID " + (i + 1), x + 102, 101, active ? "#000" : "#fff");
    label(ctx, state, x + 102, 144, active ? "#000" : "#fff");
  });
  return [
    "PID 1 has the CPU",
    "PID 1 blocks",
    "PID 3 takes a turn",
    "PID 1 wakes up",
    "PID 1 runs again",
  ][step];
}

function planner(ctx, progress) {
  const step = Math.floor(progress * 4);
  const nodes = [
    [80, 120],
    [360, 46],
    [360, 194],
    [640, 120],
  ];
  for (const [a, b, cost, visit] of [
    [0, 1, 40, 1],
    [1, 3, 55, 2],
    [0, 2, 20, 3],
    [2, 3, 45, 4],
  ]) {
    const [x, y] = nodes[a],
      [u, v] = nodes[b];
    const current = step >= visit && (visit > 2 || step < 3);
    ctx.strokeStyle = current ? ice : "#516573";
    ctx.lineWidth = current ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.stroke();
    label(ctx, "€" + cost, (x + u) / 2, (y + v) / 2 + (visit < 3 ? -12 : 30));
  }
  nodes.forEach(([x, y], i) => {
    const onRoute =
      i === 0 ||
      (i === 1 && (step === 1 || step === 2)) ||
      (i === 2 && step >= 3) ||
      (i === 3 && (step === 2 || step === 4));
    ctx.fillStyle = onRoute ? ice : "#fff";
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
    label(ctx, "ABCD"[i], x, y + 8, "black");
  });
  return [
    "A → D · €75 budget",
    "A → B · €40",
    "A → B → D · €95 exceeds budget",
    "A → C · €20",
    "A → C → D · €65 within budget",
  ][step];
}

for (const [id, draw] of Object.entries({ display, fifo, zeos, planner })) {
  const project = document.getElementById(id);
  const figure = project.querySelector(".demo");
  const ctx = figure.querySelector("canvas").getContext("2d");
  const status = figure.querySelector(".status");
  let frame;
  function play(manual = false) {
    cancelAnimationFrame(frame);
    if (!project.open) return;
    figure.hidden = false;
    const duration = id === "display" ? 2200 : 4600;
    const start = performance.now();
    function tick(now) {
      const progress =
        preference.matches && !manual
          ? 1
          : Math.min(1, Math.max(0, now - start) / duration);
      ctx.clearRect(0, 0, 720, 240);
      status.textContent = draw(ctx, progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    tick(start);
  }
  project.addEventListener("toggle", () => play());
  figure.querySelector("button").addEventListener("click", () => play(true));
  preference.addEventListener("change", () => play());
}
