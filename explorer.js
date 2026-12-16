const recording = document.querySelector("video");
recording.closest("details").addEventListener("toggle", (event) => {
  if (!event.target.open) recording.pause();
});

const fractal = document.querySelector("#mandelbrot");
const plot = document.querySelector("#plot");
const controls = document.querySelector(".controls");
const zoomIn = document.querySelector("#in");
const zoomOut = document.querySelector("#out");
const reset = document.querySelector("#reset");
const width = 800,
  rows = 160;
let workers = [],
  frame,
  zoom = 1;

function stopRender() {
  cancelAnimationFrame(frame);
  workers.forEach((worker) => worker.terminate());
  workers = [];
}

function render(next, replay = false) {
  stopRender();
  zoom = next;
  zoomOut.disabled = reset.disabled = zoom === 1;
  zoomIn.disabled = zoom === 256;
  controls.querySelector("output").textContent = zoom + "×";
  controls.hidden = false;
  plot.width = width;
  plot.height = rows * 4;
  const ctx = plot.getContext("2d");
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, width, plot.height);
  const bands = [];
  function reveal(start) {
    function draw(now) {
      const height =
        preference.matches && !replay
          ? rows
          : Math.min(rows, Math.ceil((rows * (now - start)) / 1920));
      for (const { image, firstRow } of bands)
        ctx.putImageData(image, 0, firstRow, 0, 0, width, height);
      if (height < rows) frame = requestAnimationFrame(draw);
    }
    draw(start);
  }
  for (let firstRow = 0; firstRow < plot.height; firstRow += rows) {
    const worker = new Worker("render.js?v=5");
    workers.push(worker);
    worker.onmessage = ({ data }) => {
      worker.terminate();
      bands.push({ image: new ImageData(data.pixels, width), firstRow });
      if (bands.length === 4) frame = requestAnimationFrame(reveal);
    };
    worker.onerror = () => {
      stopRender();
      controls.hidden = true;
      plot.hidden = true;
    };
    worker.postMessage({ width, zoom, firstRow, rows });
  }
}
zoomIn.onclick = () => render(zoom * 2);
zoomOut.onclick = () => render(zoom / 2);
reset.onclick = () => render(1);
document.querySelector("#rerender").onclick = () => render(zoom, true);
plot.hidden = true;
if (window.Worker && location.protocol !== "file:") {
  fractal.addEventListener("toggle", () => {
    if (!fractal.open) return stopRender();
    plot.hidden = false;
    render(zoom);
  });
}
window.addEventListener("hashchange", () => {
  const target = document.getElementById(location.hash.slice(1));
  if (!welcome.open && target?.matches("details.project")) target.open = true;
});
