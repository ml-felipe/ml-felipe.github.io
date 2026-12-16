const motion = document.querySelector("#motion");
const preference = matchMedia("(prefers-reduced-motion: reduce)");

function setMotion(enabled) {
  document.documentElement.toggleAttribute("data-motion", enabled);
  motion.setAttribute("aria-pressed", String(enabled));
}

motion.hidden = false;
motion.addEventListener("click", () =>
  setMotion(motion.getAttribute("aria-pressed") !== "true"),
);
preference.addEventListener("change", () => setMotion(!preference.matches));
setMotion(!preference.matches);

// Keep the working directory in sync with the section under the header.
const path = document.querySelector("#path");
const sections = [
  [document.querySelector("#work"), "projects"],
  [document.querySelector("#about"), "about"],
];
function updatePath() {
  let directory = "~";
  for (const [section, name] of sections) {
    if (section.getBoundingClientRect().top <= innerHeight * 0.35) {
      directory = "~/" + name;
    }
  }
  if (path.textContent !== directory) path.textContent = directory;
}
window.addEventListener("scroll", updatePath, { passive: true });
window.addEventListener("resize", updatePath);
document.addEventListener("toggle", updatePath, true);
updatePath();

// Move the same block cursor between rows for pointer and keyboard navigation.
const work = document.querySelector("#work");
const cursor = document.querySelector("#selection");
function selectRow(event) {
  const row = event.target.closest("summary");
  if (row && work.contains(row)) {
    const center = row.getBoundingClientRect().top + row.offsetHeight / 2;
    cursor.style.top = center - work.getBoundingClientRect().top + "px";
    cursor.style.opacity = "1";
  } else {
    cursor.style.opacity = "0";
  }
}
work.addEventListener("pointerover", selectRow);
work.addEventListener("pointerleave", () => (cursor.style.opacity = "0"));
document.addEventListener("focusin", selectRow);
window.addEventListener("resize", () => (cursor.style.opacity = "0"));
