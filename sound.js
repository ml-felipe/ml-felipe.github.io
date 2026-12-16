// Short, original bell-like tones with an inharmonic tail and a soft attack.
const sound = document.querySelector("#sound");
const interactive = "a[href], summary, button:enabled";
let context;
let enabled = true;
let lastHover = -Infinity;

function tone(frequency, endFrequency, amplitude, decay, delay = 0) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime + delay;
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(
    endFrequency,
    start + decay,
  );
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(amplitude, start + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.00001, start + decay);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + decay);
}

function hover() {
  if (!enabled || performance.now() - lastHover < 85) return;
  context ??= new AudioContext();
  // Never queue a blocked hover to play over the user's first click.
  if (context.state !== "running") return;
  lastHover = performance.now();
  tone(1080, 846, 0.049, 0.12);
  tone(2630, 2580, 0.013, 0.15);
  tone(434, 408, 0.026, 0.09);
}

function confirmSelection() {
  tone(327, 238, 0.09, 0.23);
  tone(699, 643, 0.046, 0.32);
  tone(1510, 1484, 0.019, 0.34);
  tone(497, 486, 0.042, 0.42, 0.042);
}

function activateAudio() {
  context ??= new AudioContext();
  if (context.state === "suspended") context.resume().catch(() => {});
}

if (window.AudioContext) {
  sound.hidden = false;
  sound.addEventListener("click", () => {
    enabled = !enabled;
    sound.setAttribute("aria-pressed", String(enabled));
  });
  document.addEventListener("pointerover", (event) => {
    const target = event.target.closest(interactive);
    if (
      event.pointerType === "mouse" &&
      target &&
      !target.contains(event.relatedTarget)
    )
      hover();
  });
  document.addEventListener("keydown", (event) => {
    if (enabled && event.key === "Tab") activateAudio();
  });
  document.addEventListener("focusin", (event) => {
    if (
      event.target.matches(interactive) &&
      event.target.matches(":focus-visible")
    )
      hover();
  });
  document.addEventListener("pointerdown", (event) => {
    if (!enabled || event.button !== 0 || event.pointerType !== "mouse") return;
    activateAudio();
    // Start before an external link unloads this document.
    if (event.target.closest('a[href^="https:"]')) confirmSelection();
  });
  document.addEventListener("click", (event) => {
    if (!enabled) return;
    activateAudio();
    const target = event.target.closest(interactive);
    if (
      !target ||
      (event.pointerType === "mouse" && target.matches('a[href^="https:"]'))
    )
      return;
    confirmSelection();
  });
}
