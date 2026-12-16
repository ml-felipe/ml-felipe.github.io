const preference = matchMedia("(prefers-reduced-motion: reduce)");
const welcome = document.querySelector("#welcome");
function applyMotion() {
  document.documentElement.toggleAttribute("data-motion", !preference.matches);
}
preference.addEventListener("change", applyMotion);
welcome.showModal();
document.addEventListener("keydown", (event) => {
  if (welcome.open && event.key === "Enter") {
    event.preventDefault();
    document.querySelector("#enter").click();
  }
});
welcome.addEventListener("cancel", (event) => event.preventDefault());
document.querySelector("#enter").addEventListener(
  "click",
  () => {
    welcome.close();
    applyMotion();
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches("details.project")) target.open = true;
    const focus =
      target?.querySelector("summary") ?? document.querySelector("h1");
    focus.tabIndex = focus.matches("summary") ? 0 : -1;
    focus.focus({ preventScroll: true });
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
    if (!preference.matches)
      document.querySelector("main").animate(
        [
          { opacity: 0.4, transform: "translateY(12px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 280, easing: "ease-out" },
      );
  },
  { once: true },
);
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
