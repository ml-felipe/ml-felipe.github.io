const motionButton = document.querySelector("#motion");
const signal = motionButton.querySelector("canvas");
const ink = signal.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let timer;
let phase = 0;

// Render a moving trace on a fixed grid of terminal-sized dots.
function drawSignal() {
  ink.clearRect(0, 0, signal.width, signal.height);
  for (let column = 0; column < 55; column++) {
    const x = column + phase;
    const wave = Math.sin(x * 0.35) * Math.cos(x * 0.078);
    const y = 4 + Math.round(3.6 * wave);
    ink.fillStyle = "#414141";
    ink.fillRect(column * 8, 26, 4, 4);
    ink.fillStyle = "#fff";
    ink.fillRect(column * 8, 2 + y * 6, 5, 5);
  }
}

function setMotion(enabled) {
  clearInterval(timer);
  document.documentElement.toggleAttribute("data-motion", enabled);
  motionButton.toggleAttribute("data-paused", !enabled);
  const label = enabled ? "Pause animations" : "Play animations";
  motionButton.setAttribute("aria-label", label);
  motionButton.title = label;
  drawSignal();
  if (enabled) {
    timer = setInterval(() => {
      phase += 0.7;
      drawSignal();
    }, 80);
  }
}

motionButton.hidden = false;
motionButton.addEventListener("click", () =>
  setMotion(motionButton.hasAttribute("data-paused")),
);
reducedMotion.addEventListener("change", () =>
  setMotion(!reducedMotion.matches),
);
setMotion(!reducedMotion.matches);
