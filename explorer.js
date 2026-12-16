const demo = document.querySelector("video");
demo.closest("details").addEventListener("toggle", (event) => {
  if (!event.target.open) demo.pause();
});
function startExplorer() {
  const canvas = document.querySelector("#plot");
  const worker = new Worker("render.js");
  const controls = document.querySelector(".controls");
  const zoomIn = document.querySelector("#in");
  const zoomOut = document.querySelector("#out");
  const reset = document.querySelector("#reset");
  let zoom = 1;
  function update(next) {
    zoom = next;
    zoomOut.disabled = reset.disabled = zoom === 1;
    zoomIn.disabled = zoom === 256;
    controls.querySelector("output").textContent = zoom + "×";
    canvas.hidden = zoom === 1;
    if (zoom > 1) worker.postMessage({ zoom, width: 1000 });
  }
  worker.onmessage = ({ data }) => {
    if (data.zoom !== zoom) return;
    canvas.width = data.width;
    canvas.height = data.width * 0.8;
    canvas
      .getContext("2d")
      .putImageData(new ImageData(data.pixels, canvas.width), 0, 0);
  };
  worker.onerror = () => {
    controls.hidden = true;
    canvas.hidden = true;
  };
  zoomIn.onclick = () => update(zoom * 2);
  zoomOut.onclick = () => update(zoom / 2);
  reset.onclick = () => update(1);
  update(1);
  controls.hidden = false;
}
if (window.Worker && location.protocol !== "file:") {
  document
    .querySelector("#mandelbrot")
    .addEventListener("toggle", startExplorer, { once: true });
}

// A project linked directly from a CV opens with its evidence visible.
function revealProject() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches("details.project")) target.open = true;
}
window.addEventListener("hashchange", revealProject);
revealProject();
