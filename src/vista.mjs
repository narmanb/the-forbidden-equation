import {
  canvas,
  ctx,
  rect,
  line,
  disk,
  ring,
  poly,
  random,
  mix,
  shine,
  star,
  stamp,
  ink,
  gold,
  lemon,
  aqua,
  gem,
} from './pixels.mjs';
import { sprite } from './art.mjs';
// Hand-lettered capitals, with a separate shadow, bevel and gilded face.
const capitals = {
  F: [
    '111111111',
    '011000011',
    '011000001',
    '011000000',
    '011000100',
    '011111100',
    '011000100',
    '011000000',
    '011000000',
    '011000000',
    '111100000',
  ],
  O: [
    '001111100',
    '011000110',
    '110000011',
    '110000011',
    '110000011',
    '110000011',
    '110000011',
    '110000011',
    '110000011',
    '011000110',
    '001111100',
  ],
  R: [
    '111111100',
    '011000110',
    '011000011',
    '011000011',
    '011000110',
    '011111100',
    '011011000',
    '011001100',
    '011000110',
    '011000011',
    '1111000111',
  ],
  B: [
    '111111100',
    '011000110',
    '011000011',
    '011000011',
    '011000110',
    '011111110',
    '011000011',
    '011000011',
    '011000011',
    '011000110',
    '111111100',
  ],
  I: ['1111', '0110', '0110', '0110', '0110', '0110', '0110', '0110', '0110', '0110', '1111'],
  D: [
    '111111000',
    '011001110',
    '011000011',
    '011000011',
    '011000011',
    '011000011',
    '011000011',
    '011000011',
    '011000011',
    '011001110',
    '111111000',
  ],
  E: [
    '11111111',
    '01100011',
    '01100001',
    '01100000',
    '01100100',
    '01111100',
    '01100100',
    '01100000',
    '01100001',
    '01100011',
    '11111111',
  ],
  N: [
    '111000111',
    '011000010',
    '011100010',
    '010110010',
    '010110010',
    '010011010',
    '010011010',
    '010001110',
    '010000110',
    '010000110',
    '111000010',
  ],
  U: [
    '111100111',
    '011000010',
    '011000010',
    '011000010',
    '011000010',
    '011000010',
    '011000010',
    '011000010',
    '011000010',
    '011000110',
    '001111100',
  ],
  A: [
    '000011000',
    '000011000',
    '000111000',
    '000101100',
    '000101100',
    '001000110',
    '001000110',
    '001111110',
    '010000011',
    '010000011',
    '1110001111',
  ],
  T: [
    '1111111111',
    '1100110011',
    '1000110001',
    '0000110000',
    '0000110000',
    '0000110000',
    '0000110000',
    '0000110000',
    '0000110000',
    '0000110000',
    '0001111000',
  ],
  H: [
    '111101111',
    '011000110',
    '011000110',
    '011000110',
    '011000110',
    '011111110',
    '011000110',
    '011000110',
    '011000110',
    '011000110',
    '111101111',
  ],
};
capitals.Q = [...capitals.O, '000001100', '0000001111'];
export function word(text, scale, space) {
  const w = [...text].reduce((n, l) => n + capitals[l][0].length * scale + space, 0) - space;
  const a = canvas(w + 8, scale * 13 + 9),
    c = ctx(a);
  for (let k = 3; k >= 0; k--) {
    let x = 4;
    for (const l of text) {
      capitals[l].forEach((row, y) =>
        [...row].forEach((b, i) => {
          if (+b)
            for (let j = 0; j < scale; j++) {
              let col =
                k === 3
                  ? '#060e20'
                  : k === 2
                    ? '#67362e'
                    : k === 1
                      ? '#bd743a'
                      : mix('#fffbd8', '#efb858', Math.min(1, (y + j / scale) / 11) ** 1.6);
              const pad = k === 3 ? 1 : 0;
              rect(
                c,
                x + i * scale - pad,
                2 + y * scale + j + k * scale * 0.53 - pad,
                scale + pad * 2,
                1 + pad * 2,
                col,
              );
            }
        }),
      );
      x += capitals[l][0].length * scale + space;
    }
  }
  return a;
}
export function logo() {
  const a = canvas(218, 96),
    c = ctx(a);
  for (const [l, s, g, y] of [
    ['THE', 1, 4, 1],
    ['FORBIDDEN', 2, 4, 21],
    ['EQUATION', 2, 6, 51],
  ]) {
    const w = word(l, s, g);
    c.drawImage(w, Math.round(109 - w.width / 2), y);
  }
  for (let d of [-1, 1]) {
    line(c, 109 + d * 25, 8, 109 + d * 72, 8, gold);
    star(c, 109 + d * 25, 8, 1, lemon);
    disk(c, 109 + d * 76, 8, 1, 1, gold);
    line(c, 109 + d * 10, 89, 109 + d * 76, 89, gold);
    star(c, 109 + d * 10, 89, 1, lemon);
  }
  star(c, 109, 89, 4, lemon);
  return a;
}
export function landscape() {
  const a = canvas(512, 288),
    c = ctx(a),
    rnd = random(762),
    int = (n) => Math.floor(rnd() * n);
  const sky = ['#071329', '#112856', '#22528b', '#388db0', '#ffbb8e', '#834575'];
  for (let y = 0; y < 216; y++) {
    const t = y / 44,
      i = Math.floor(t);
    rect(c, 0, y, 512, 1, mix(sky[i], sky[i + 1], t - i));
  }
  for (let i = 0; i < 540; i++) {
    let x = int(512),
      y = int(140);
    if (i % 28 === 0) {
      star(c, x, y, 1 + (i % 3), '#d2ffff');
      shine(c, x, y, 10, '#279cff', 0.42);
    } else rect(c, x, y, 1, 1, ['#4483a0', '#bce3ed', '#6b9fbd'][int(3)]);
  }
  // Wisps lit from the horizon
  for (let i = 0; i < 42; i++) {
    let x = int(570) - 30,
      y = 58 + int(120),
      d = int(4) + 1;
    if (Math.abs(x - 375) < 66 && y < 115) continue;
    for (let j = 0; j < 9; j++) {
      const xx = x + int(44),
        yy = y + int(7),
        r = int(24) + 4,
        h = int(d * 2) + 1;
      disk(c, xx, yy, r, h, '#669ac340');
      rect(c, xx - r + 2, yy + h, r + 8, 1, '#efb7bf55');
    }
  }
  shine(c, 376, 101, 116, '#168fba', 0.54);
  function ridge(base, height, col, lite) {
    let y = base;
    for (let x = 0; x < 512; x++) {
      const goal =
        base + height * (Math.sin(x * 0.066) + 0.5 * Math.cos(x * 0.14) + 0.56 * Math.sin(x * 0.041));
      y += (goal - y) * 0.23 + int(5) - 2;
      rect(c, x, y, 1, 220 - y, col);
      if (rnd() < 0.55) rect(c, x, y, 1, int(7), lite);
    }
  }
  ridge(163, 15, '#44649a', '#6f86af');
  ridge(175, 18, '#28477a', '#45618b');
  function tower(x, y, w, col, light) {
    rect(c, x - w, y, 2 * w + 1, 218 - y, col);
    poly(
      c,
      [
        [x - w - 2, y],
        [x, y - w * 3 - 4],
        [x + w + 2, y],
      ],
      col,
    );
    rect(c, x, y - w * 3 - 10, 1, 10, col);
    line(c, x, y - w * 3 - 4, x - w - 1, y, light);
    for (let i = 0; i < 3; i++) rect(c, x - w - 1, y + i * 9, w * 2 + 3, 1, light);
    for (let i = 0; i < 6; i++)
      rect(c, x + int(w * 2) - w, y + 3 + int(27), 1, 2, rnd() < 0.3 ? '#ffcd84' : light);
  }
  for (let i = 0; i < 36; i++) tower(202 + int(314), 156 + int(46), 1 + int(5), '#233969', '#496090');
  rect(c, 0, 210, 512, 78, '#275787');
  for (let i = 0; i < 740; i++) {
    const x = int(512),
      y = 210 + int(60);
    rect(c, x, y, 1 + int(12), 1, Math.abs(x - 371) < int(64) ? '#66c7d3' : '#39699a');
  }
  // The observatory and its broken aqueducts
  for (let x = 205; x < 540; x += 40) {
    rect(c, x, 180, 41, 6, '#101d3c');
    rect(c, x, 179, 41, 1, '#6b7499');
    rect(c, x, 182, 41, 1, '#314166');
    for (let j = 0; j < 17; j++) {
      const w = 20 - Math.sqrt(256 - (j - 16) ** 2);
      for (let d of [-1, 1]) rect(c, x + 20 + (d === 1 ? 20 - w : -20), 186 + j, w, 1, '#132243');
    }
    rect(c, x - 4, 194, 8, 19, '#132243');
    rect(c, x - 5, 209, 10, 2, '#20335b');
    tower(x, 171, 3, '#142343', '#475277');
  }
  for (let i = 0; i < 17; i++) {
    const x = 313 + int(122);
    rect(c, x, 174, int(13) + 6, 32 + int(36), '#0b142c');
    rect(c, x, 183, 2, 30 + int(17), '#213554');
  }
  for (let j = 0; j < 44; j++) {
    const x = 313 + int(122),
      y = 179 + int(33);
    rect(c, x, y, 1 + int(3), 6 + int(16), '#1a2c4b');
    if (j % 3 === 0) rect(c, x, y, 1, 4, '#ffae66');
  }
  for (let x of [322, 331, 398, 408, 417]) {
    rect(c, x, 186, 4, 58, '#246592');
    rect(c, x, 186, 2, 51, '#47bac9');
    for (let j = 0; j < 10; j++) rect(c, x + int(4), 186 + int(45), 1, int(6), '#93e2e0');
  }
  for (let x of [347, 404, 327, 425, 292, 456])
    tower(x, 137 + Math.abs(375 - x) * 0.42, 6, '#132544', '#54789b');
  for (let x of [354, 396, 339, 411]) tower(x, 143 + Math.abs(x - 375) * 0.6, 5, '#0d1934', '#537297');
  for (let j = 0; j < 7; j++) {
    let w = 21 + j * 3;
    rect(c, 375 - w, 139 + j * 5, 2 * w + 1, 5, '#101b36');
    rect(c, 375 - w, 139 + j * 5, 2 * w + 1, 1, j % 2 ? gold : '#6dc4d1');
  }
  for (const x of [365, 375, 385]) {
    rect(c, x - 3, 151, 7, 19, '#030c22');
    disk(c, x, 151, 3, 5, '#030c22');
    rect(c, x - 1, 151, 3, 18, aqua);
    shine(c, x, 156, 15, '#0bc9ff', 0.55);
  }
  // Brass celestial mechanism, with etched ticks and small orbiting satellites
  for (const r of [46, 50, 53, 65]) ring(c, 375, 84, r, r, r === 65 ? '#72b7cd88' : gold);
  for (let i = 0; i < 96; i++) {
    const t = (i * Math.PI) / 48,
      h = i % 4 ? 52 : 48;
    line(
      c,
      375 + h * Math.cos(t),
      84 + h * Math.sin(t),
      375 + 55 * Math.cos(t),
      84 + 55 * Math.sin(t),
      i % 4 ? '#ffd89788' : lemon,
    );
    if (i % 12 === 0) {
      const x = 375 + 53 * Math.cos(t),
        y = 84 + 53 * Math.sin(t);
      disk(c, x, y, 4, 4, ink);
      ring(c, x, y, 4, 4, gold);
      star(c, x, y, 2, lemon);
    }
  }
  for (const d of [-1, 1])
    for (let i = 0; i < 530; i++) {
      const t = i / 84,
        x = 70 * Math.cos(t),
        y = 15 * Math.sin(t);
      rect(c, 375 + x, 84 + y + x * d * 0.38, 1, 1, i < 265 ? '#ffdb8f' : '#f7c57388');
    }
  for (let i = 0; i < 26; i++) {
    let x = 375 + int(82) - 41,
      y = 84 + int(70) - 35;
    if (Math.abs(x - 375) > 17) gem(c, x, y, 1 + int(3), 3 + int(6));
  }
  shine(c, 375, 80, 60, '#0de1e1', 0.6);
  gem(c, 375, 81, 18, 42);
  poly(
    c,
    [
      [357, 82],
      [383, 73],
      [375, 81],
      [393, 78],
      [367, 90],
      [374, 82],
    ],
    '#0e4062',
  );
  line(c, 357, 81, 382, 73, '#ffffff');
  line(c, 369, 89, 392, 78, aqua);
  star(c, 370, 63, 3, '#fff');
  star(c, 382, 98, 2, '#fff');
  // Foreground boughs and descending masonry
  function pine(x, y, h, col) {
    rect(c, x, y, 2, h, col);
    for (let i = 2; i < h; i += 2) {
      let w = 0.23 * i * (0.5 + rnd() * 0.6);
      for (let d of [-1, 1])
        for (let j = 0; j < w; j++) {
          rect(c, x + j * d, y + i + j * 0.65, 1, 1 + int(5), col);
        }
    }
  }
  for (let x = 0; x < 308; x += 4) pine(x, 86 + x * 0.38 + int(45), 158, '#091730');
  for (let i = 0; i < 34; i++) pine(450 + int(64), 74 + int(106), 166, '#08142a');
  for (let j = 0; j < 8; j++) {
    const x = 317 + j * 21,
      y = 220 + j * 5;
    rect(c, 0, y, x, 70, '#080f20');
    rect(c, 0, y, x, 2, '#435779');
    rect(c, x - 19, y, 19, 1, '#8592af');
    for (let i = 0; i < 12; i++) rect(c, x - int(60), y + int(14), int(10), 2, '#182241');
  }
  for (let i = 0; i < 165; i++) {
    const x = int(301),
      y = 222 + int(59);
    rect(c, x, y, 3 + int(13), 2, '#0a1327');
  }
  for (let x = 0; x < 512; x++) {
    const h = Math.floor(22 + 15 * Math.cos(x * 0.026) + int(12));
    rect(c, x, 288 - h, 1, h, '#060e1d');
    if (rnd() < 0.16) rect(c, x, 286 - h, 2, 3, '#216371');
  }
  for (let i = 0; i < 16; i++) pine(465 + int(50), 125 + int(100), 160, '#060e1d');
  for (const x of [233, 316]) {
    rect(c, x - 4, 199, 9, 21, '#111931');
    rect(c, x - 6, 198, 13, 3, '#46536c');
    rect(c, x - 3, 188, 7, 10, ink);
    rect(c, x - 2, 189, 5, 8, '#ff8e35');
    rect(c, x - 1, 190, 3, 6, lemon);
    rect(c, x - 4, 187, 9, 2, ink);
    rect(c, x, 183, 1, 4, ink);
    shine(c, x, 193, 22, '#ff711f', 0.68);
  }
  c.drawImage(sprite('hero', 1, 0, 'idle'), 254, 182);
  const shade = c.createLinearGradient(0, 0, 326, 0);
  shade.addColorStop(0, '#050b1cef');
  shade.addColorStop(0.53, '#071127cf');
  shade.addColorStop(1, '#07112700');
  rect(c, 0, 0, 326, 288, shade);
  return a;
}
