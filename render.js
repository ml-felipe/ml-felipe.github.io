// Keep the poster and interactive zooms on the same escape-time palette.
const inks = [
  [9, 15, 37],
  [17, 38, 151],
  [20, 66, 249],
  [59, 109, 255],
  [154, 190, 251],
  [244, 240, 217],
  [255, 129, 66],
  [255, 73, 21],
  [128, 32, 33],
  [10, 14, 34],
];
function paint(width, zoom, firstRow, rows) {
  const height = width * 0.8;
  const pixels = new Uint8ClampedArray(width * rows * 4);
  const scale = 0.012 / (width * zoom);
  for (let y = firstRow; y < firstRow + rows; y++) {
    const b = 0.13182590420533 + (height / 2 - y) * scale;
    for (let x = 0; x < width; x++) {
      const a = -0.743643887037151 + (x - width / 2) * scale;
      let u = 0,
        v = 0,
        n = 0;
      while (u * u + v * v < 64 && n < 320) {
        const next = u * u - v * v + a;
        v = 2 * u * v + b;
        u = next;
        n++;
      }
      const smooth = n - Math.log2(Math.log2(u * u + v * v) / 2);
      const t = n === 320 ? 0 : (smooth * 0.255) % 9;
      const index = Math.floor(t);
      const fraction = t - index;
      const offset = ((y - firstRow) * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        pixels[offset + c] =
          inks[index][c] * (1 - fraction) + inks[index + 1][c] * fraction;
      }
      pixels[offset + 3] = 255;
    }
  }
  return pixels;
}
self.onmessage = ({ data }) => {
  const pixels = paint(data.width, data.zoom, data.firstRow, data.rows);
  self.postMessage({ ...data, pixels }, [pixels.buffer]);
};
