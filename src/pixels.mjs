// Integer raster primitives. All coordinates in native art pixels.
export const canvas = (w, h) => {
  const a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  return a;
};
export const ctx = (a) => {
  const c = a.getContext('2d');
  c.imageSmoothingEnabled = false;
  return c;
};
export const rect = (c, x, y, w, h, col) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
export function line(c, x, y, X, Y, color) {
  const steps = Math.max(1, Math.abs(X - x), Math.abs(Y - y));
  for (let i = 0; i <= steps; i++) rect(c, x + ((X - x) * i) / steps, y + ((Y - y) * i) / steps, 1, 1, color);
}
export function disk(c, x, y, r, s, col) {
  for (let i = -s; i <= s; i++) {
    const w = Math.round(Math.sqrt(Math.max(0, 1 - (i / s) ** 2)) * r);
    rect(c, x - w, y + i, w * 2 + 1, 1, col);
  }
}
export function ring(c, x, y, r, s, col, start = 0, end = Math.PI * 2) {
  const count = Math.ceil((end - start) * Math.max(r, s) * 1.4);
  for (let i = 0; i <= count; i++) {
    const t = start + (i / count) * (end - start);
    rect(c, x + r * Math.cos(t), y + s * Math.sin(t), 1, 1, col);
  }
}
export function poly(c, points, col) {
  const yy = points.map((a) => a[1]);
  for (let y = Math.ceil(Math.min(...yy)); y <= Math.max(...yy); y++) {
    let row = [];
    points.forEach(([x1, y1], i) => {
      const [x2, y2] = points[(i + 1) % points.length];
      if (y >= y1 != y >= y2) row.push(Math.round(x1 + ((x2 - x1) * (y - y1)) / (y2 - y1)));
    });
    row.sort((a, b) => a - b);
    for (let j = 0; j < row.length; j += 2) rect(c, row[j], y, row[j + 1] - row[j] + 1, 1, col);
  }
}
export const random = (seed) => () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
export const mix = (a, b, t) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
export function shine(c, x, y, r, color, alpha = 1) {
  const grad = c.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, color);
  grad.addColorStop(1, color + '00');
  c.save();
  c.globalAlpha *= alpha;
  c.globalCompositeOperation = 'lighter';
  rect(c, x - r, y - r, r * 2, r * 2, grad);
  c.restore();
}
export function star(c, x, y, r, col) {
  rect(c, x - r, y, r * 2 + 1, 1, col);
  rect(c, x, y - r - 1, 1, 2 * r + 3, col);
  if (r > 2) rect(c, x - 1, y - 1, 3, 3, col);
}
export function stamp(c, x, y, art, pal) {
  art
    .trim()
    .split('/')
    .forEach((row, j) =>
      [...row].forEach((k, i) => {
        if (pal[k]) rect(c, x + i, y + j, 1, 1, pal[k]);
      }),
    );
}
export const ink = '#080f20',
  gold = '#dc984c',
  lemon = '#ffe69a',
  aqua = '#65fff7';
export function gem(c, x, y, w, h, p = ['#12447b', '#0c9ca8', '#35ecdc', '#ddffef']) {
  poly(
    c,
    [
      [x, y - h],
      [x + w, y - 2],
      [x, y + h],
      [x - w, y + 1],
    ],
    p[0],
  );
  poly(
    c,
    [
      [x, y - h],
      [x - 1, y + 2],
      [x - w, y + 1],
    ],
    p[2],
  );
  poly(
    c,
    [
      [x, y - h],
      [x + w, y - 2],
      [x + 2, y + 1],
    ],
    p[1],
  );
  poly(
    c,
    [
      [x, y - h],
      [x + 2, y + 1],
      [x - 2, y + 5],
    ],
    p[3],
  );
  poly(
    c,
    [
      [x + w, y - 2],
      [x + 1, y + h],
      [x + 2, y + 1],
    ],
    p[2],
  );
  line(c, x, y - h, x - w, y + 1, p[3]);
}
