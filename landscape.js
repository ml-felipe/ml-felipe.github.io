// An original blue-hour landscape drawn on a low-resolution pixel grid.
const canvas = document.querySelector('#land');
canvas.width = 1000;
canvas.height = 440;
const ctx = canvas.getContext('2d');
let seed = 12489;
function random() {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 4294967296;
}
function ridge(base, height, color, frequency) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 440);
  for (let x = 0; x <= 1000; x += 2) {
    ctx.lineTo(x, base + height * (Math.cos(x * frequency) + .4 * Math.sin(x * frequency * 2.7)) + random() * 2);
  }
  ctx.lineTo(1000, 440);
  ctx.fill();
}
const sky = ctx.createLinearGradient(0, 0, 0, 345);
sky.addColorStop(0, '#394773');
sky.addColorStop(.52, '#9a91a6');
sky.addColorStop(1, '#e1beaf');
ctx.fillStyle = sky;
ctx.fillRect(0, 0, 1000, 440);
ctx.fillStyle = '#f1d8b8';
ctx.beginPath();
ctx.arc(756, 92, 12, 0, Math.PI * 2);
ctx.fill();
ridge(265, 22, '#99929f', .013);
ridge(292, 15, '#837e90', .021);
// Receding concrete spans on the far hillside.
ctx.fillStyle = '#797780';
for (let i = 0; i < 13; i++) {
  const x = 410 + i * 49;
  ctx.fillRect(x, 281 - i * 2, 50, 5);
  ctx.fillRect(x + 4, 283 - i * 2, 5, 65);
}
ridge(316, 12, '#717681', .014);
ridge(343, 20, '#525e65', .007);
ridge(381, 18, '#3c494c', .014);
function pole(x, y, size) {
  ctx.fillStyle = '#343945';
  ctx.fillRect(x, y, 4 * size, 116 * size);
  ctx.fillRect(x - 16 * size, y + 3, 35 * size, 4 * size);
  for (const offset of [-12, 12]) ctx.fillRect(x + offset * size, y, 2 * size, 5 * size);
}
pole(655, 280, .44);
pole(835, 209, 1.24);
ctx.strokeStyle = '#4c4a59';
for (const off of [-13, 13]) {
  ctx.beginPath();
  ctx.moveTo(655 + off * .44, 280);
  ctx.quadraticCurveTo(745, 270, 835 + off * 1.24, 209);
  ctx.quadraticCurveTo(925, 172, 1020, 72 + off);
  ctx.stroke();
}
for (let i = 0; i < 55000; i++) {
  ctx.fillStyle = random() < .5 ? '#fff1' : '#15162212';
  ctx.fillRect(random() * 1000, random() * 440, 1, 1);
}
const preview = document.querySelector('#fractal');
const ink = preview.getContext('2d');
for (let x = 0; x < preview.width; x++) {
  for (let y = 0; y < preview.height; y++) {
    const a = x / 110 - 2.1, b = (y - 80) / 100;
    let u = 0, v = 0, n = 0;
    while (u * u + v * v < 4 && n < 36) {
      [u, v] = [u * u - v * v + a, 2 * u * v + b];
      n++;
    }
    ink.fillStyle = n === 36 ? '#212230' : 'hsl(' + (220 + n * 5) + ' 34% ' + (36 + n % 32) + '%)';
    ink.fillRect(x, y, 1, 1);
  }
}
