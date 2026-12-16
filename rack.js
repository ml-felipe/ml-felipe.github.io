// Orthographic projection. Each face is drawn in its own local coordinates.
const panel = document.querySelector("#rack");
const ctx = panel.getContext("2d");
ctx.scale(2, 2);
const mint = "#83f5c2";
const edge = "#5ba48d";
const metal = "#101f20";
const dark = "#080f12";

function line(points, color, width = 1) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
function box(x, y, w, h, fill, border) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
  }
}
function dot(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function face(origin, horizontal, vertical, draw) {
  ctx.save();
  ctx.transform(...horizontal, ...vertical, ...origin);
  draw();
  ctx.restore();
}

const right = [1, 0.36],
  back = [1, -0.54],
  down = [0, 1];
const width = 201,
  depth = 118;
function lid() {
  box(0, 0, width, depth, "#142c29", mint);
  for (let i = 2; i < width; i += 3)
    line(
      [
        [i, 1],
        [i, depth - 1],
      ],
      "#23463d",
      0.65,
    );
  box(8, 7, 185, 104, "#112523", edge);
  for (let row = 0; row < 16; row++) {
    for (let col = 0; col < 28; col++) {
      dot(
        21 + col * 5.9,
        17 + row * 5.5,
        1.05,
        (col + row) % 3 === 0 ? "#417261" : "#315345",
      );
    }
  }
  for (const x of [4, 197]) for (const y of [4, 114]) dot(x, y, 1.25, mint);
}
function side() {
  box(0, 0, depth, 40, dark, edge);
  for (let x = 6; x < 115; x += 3)
    line(
      [
        [x, 4],
        [x, 36],
      ],
      "#28403d",
      0.7,
    );
  for (let x = 15; x < 96; x += 6) box(x, 10, 2.4, 20, "#467c69");
  for (const x of [6, 112]) for (const y of [6, 34]) dot(x, y, 1, edge);
}
function front(unit) {
  box(0, 0, width, 40, metal, mint);
  box(4, 4, 193, 32, dark, edge);
  for (const x of [9, 192]) {
    dot(x, 10, 1.6, edge);
    dot(x, 30, 1.6, edge);
  }
  for (let slot = 0; slot < 4; slot++) {
    const x = 16 + slot * 32;
    box(x, 8, 29, 24, "#172a29", edge);
    box(x + 3, 11, 23, 8, "#060d0e");
    for (let i = 0; i < 6; i++) box(x + 5 + i * 3.35, 12, 1, 6, "#477668");
    line(
      [
        [x + 4, 26],
        [x + 24, 26],
      ],
      edge,
      2,
    );
    box(x + 4, 21, 4, 2, slot === unit ? mint : "#396453");
  }
  for (let i = 0; i < 3; i++) {
    ctx.shadowColor = mint;
    ctx.shadowBlur = i === unit ? 12 : 4;
    dot(151 + 8 * i, 14, 2, i === unit ? "#e2fff0" : mint);
    ctx.shadowBlur = 0;
    dot(151 + 8 * i, 24, 1.6, "#4b7161");
  }
  dot(181, 20, 6, mint);
  dot(181, 20, 4, dark);
  line(
    [
      [181, 14],
      [181, 19],
    ],
    mint,
    1.7,
  );
}
// Signal paths on the base plane.
for (let i = 0; i < 5; i++) {
  const y = 245 + i * 9;
  line(
    [
      [205, y],
      [119, y + 46],
      [66, y + 27],
      [8, y + 59],
    ],
    "#315149",
    1,
  );
  dot(8, y + 59, 2, edge);
  line(
    [
      [305, y - 28],
      [393, y + 4],
      [447, y - 25],
      [502, y - 5],
    ],
    "#315149",
  );
  dot(502, y - 5, 2, edge);
}
for (let i = 2; i >= 0; i--) {
  const y = 103 + i * 56;
  face([93, y], right, back, lid);
  face([93 + width, y + width * right[1]], back, down, side);
  face([93, y], right, down, () => front(i));
}
