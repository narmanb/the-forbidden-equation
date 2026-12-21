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
import { sprite, icon } from './art.mjs';
import { colors, wet, clamp, point, spell, distance, towards } from './fields.mjs';
const palettes = [
  ['#283951', '#344b63', '#506982', '#1a293f', '#49eddc'],
  ['#27334e', '#3a4761', '#586685', '#191f39', '#c090ff'],
  ['#422f3c', '#553e45', '#805655', '#291d30', '#ff893d'],
  ['#31304c', '#444263', '#68658a', '#201f36', '#b998ff'],
  ['#212d45', '#323e5c', '#515d79', '#151d36', '#ff649d'],
  ['#23374a', '#32485b', '#456275', '#142637', '#51e3ff'],
  ['#15353b', '#24504d', '#457263', '#0c2933', '#92ffbd'],
];
function slab(c, x, y, w, h, p, rnd) {
  const [low, mid, hi, edge] = p;
  rect(c, x, y, w, h, edge);
  rect(c, x + 1, y + 1, w - 1, h - 1, low);
  rect(c, x + 1, y + 1, w - 2, h - 3, rnd() < 0.74 ? mid : mix(mid, low, 0.42));
  rect(c, x + 2, y + 1, w - 4, 1, hi);
  rect(c, x + 1, y + 2, 1, Math.floor(h / 3), hi);
  rect(c, x + w - 2, y + 1, 1, 1, low);
  for (let i = 0; i < w / 5; i++) {
    const sx = x + 2 + rnd() * (w - 6),
      sy = y + 3 + rnd() * (h - 7);
    rect(c, sx, sy, 1 + rnd() * 3, 1, low + '88');
    if (i % 2 === 0) rect(c, sx - 1, sy + 1, 1, 1, hi + '88');
  }
}
function circuit(c, x, y, r, color) {
  for (let d of [-1, 1]) {
    line(c, x, y - r, x + r * d, y, color);
    line(c, x + r * d, y, x, y + r, color);
  }
}
function pillar(c, x, y, p) {
  disk(c, x, y + 7, 15, 6, '#050c1cb0');
  for (let [off, w, h, col] of [
    [-23, 9, 32, ink],
    [-22, 7, 29, p[0]],
    [-19, 5, 25, p[2]],
    [-17, 4, 25, p[1]],
    [-13, 2, 18, p[3]],
  ]) {
    rect(c, x - w, y + off, 2 * w + 1, h, col);
  }
  for (let o of [-29, -22, 3]) {
    rect(c, x - 11, y + o, 23, 7, ink);
    rect(c, x - 10, y + o + 1, 21, 4, p[1]);
    rect(c, x - 9, y + o + 1, 19, 1, p[2]);
    rect(c, x - 8, y + o + 4, 17, 1, gold);
    rect(c, x - 4, y + o + 4, 7, 1, lemon);
  }
  rect(c, x - 6, y - 32, 13, 3, p[2]);
  rect(c, x - 5, y - 32, 10, 2, p[0]);
  circuit(c, x, y - 9, 5, gold);
  star(c, x, y - 9, 2, p[4]);
}
function wheel(c, x, y, r, p) {
  disk(c, x, y, r + 1, r + 1, ink);
  for (let i = 0; i < 12; i++) {
    const t = (i * Math.PI) / 6;
    disk(c, x + r * Math.cos(t), y + r * Math.sin(t), 2, 2, '#a26447');
  }
  disk(c, x, y, r, r, '#7e4941');
  ring(c, x, y, r - 1, r - 1, gold);
  disk(c, x, y, r - 3, r - 3, p[3]);
  for (let i = 0; i < 6; i++)
    line(c, x, y, x + (r - 2) * Math.cos(i * 1.047), y + (r - 2) * Math.sin(i * 1.047), gold);
  disk(c, x, y, 3, 3, ink);
  disk(c, x, y, 2, 2, p[4]);
}
function foliage(c, x, y, n, rnd, moss) {
  const cols = moss ? ['#482862', '#8756af', '#d987fc'] : ['#0c3643', '#126064', '#34ab91'];
  for (let i = 0; i < n; i++) {
    let sx = x + rnd() * 20 - 10,
      sy = y + rnd() * 10 - 5,
      d = rnd() * 10 - 5;
    line(c, sx, sy, sx + d, sy - 5, cols[0]);
    rect(c, sx + d, sy - 6, 3, 3, cols[1]);
    rect(c, sx + d + 1, sy - 7, 2, 1, cols[2]);
  }
}
function scenery(game) {
  const { grid: g, level: l } = game,
    a = canvas(g.w * 24, g.h * 24),
    c = ctx(a),
    p = palettes[l],
    rnd = random(473 + l);
  rect(c, 0, 0, a.width, a.height, ink);
  for (const cell of g.cells) {
    const x = cell.x * 24 - 12,
      y = cell.y * 24 - 12;
    let split = rnd() < 0.25;
    slab(c, x, y, 24, split ? 12 : 24, p, rnd);
    if (split) slab(c, x, y + 12, 24, 12, p, rnd);
    if (rnd() < 0.25) {
      let xx = x + Math.round(rnd() * 18),
        yy = y;
      for (let j = 0; j < 4; j++) {
        const X = xx + rnd() * 10 - 5,
          Y = yy + rnd() * 5;
        line(c, xx, yy, X, Y, p[3]);
        xx = X;
        yy = Y;
      }
    }
    if (rnd() < 0.22) {
      for (let j = 0; j < 6; j++) {
        let dx = x + rnd() * 15,
          dy = y + rnd() * 18;
        rect(c, dx, dy, 4, 3, p[3]);
        rect(c, dx, dy, 3, 2, p[2]);
      }
    }
    if ((y / 24 === 7 || y / 24 === 11) && l !== 4) {
      rect(c, x, y + 9, 24, 6, p[3]);
      rect(c, x, y + 10, 24, 1, '#966444');
      rect(c, x, y + 12, 24, 1, p[4] + 'aa');
      if (x % 72 === 0) {
        disk(c, x + 12, y + 12, 5, 5, p[3]);
        circuit(c, x + 12, y + 12, 5, gold);
        star(c, x + 12, y + 12, 1, aqua);
      }
    }
  }
  // Inlaid stones, old grate covers and cracks left by the fracture.
  for (const b of g.cells) {
    if (b.solid || b.water || b.metal || b.vent || b.basin || b.heal || b.fuel) continue;
    const x = b.x * 24,
      y = b.y * 24;
    const value = rnd();
    if (value < 0.055) {
      for (let i = -6; i <= 6; i += 3) {
        rect(c, x + i, y - 6, 2, 13, p[3]);
        rect(c, x + i + 1, y - 5, 1, 11, ink);
      }
      for (const d of [-1, 1]) rect(c, x - 7, y + d * 7, 16, 1, p[2]);
    } else if (value < 0.145) {
      circuit(c, x, y, 9, p[2]);
      circuit(c, x, y, 7, p[0]);
      circuit(c, x, y, 3, p[2]);
    } else if (value < 0.205 && l !== 2) {
      foliage(c, x + 2, y + 5, 4, rnd, l === 1);
    }
  }
  let cx = (l === 4 ? 15.5 : 5.5) * 24,
    cy = 9.5 * 24;
  for (let r of l === 4 ? [59, 65, 93, 99, 117, 120] : [29, 33, 39]) {
    ring(c, cx, cy, r, r, p[3]);
    ring(c, cx, cy, r - 1, r - 1, '#c68a4e99');
    for (let i = 0; i < 16; i++) {
      const t = (i * Math.PI) / 8;
      line(
        c,
        cx + (r - 4) * Math.cos(t),
        cy + (r - 4) * Math.sin(t),
        cx + r * Math.cos(t),
        cy + r * Math.sin(t),
        gold,
      );
    }
  }
  circuit(c, cx, cy, l === 4 ? 63 : 28, '#f3b96d88');
  for (const b of g.cells) {
    const x = b.x * 24,
      y = b.y * 24;
    if (b.kind === 'wall' || b.kind === 'shelf' || b.kind === 'pillar') {
      rect(c, x - 12, y + 9, 24, 10, '#050c2088');
      if (rnd() < 0.34 && l !== 2) foliage(c, x, y + 18, 8, rnd, l === 1);
    }
    if (b.level < 0) {
      rect(c, x - 12, y - 12, 24, 24, '#112a44');
      rect(c, x - 12, y - 12, 24, 2, '#08192f');
    }
    if (b.metal) {
      if (g.at(b.x, b.y - 1).metal || g.at(b.x, b.y + 1).metal) {
        for (const d of [-4, 4]) rect(c, x + d, y - 12, 2, 24, gold);
      }
      rect(c, x - 12, y - 6, 24, 13, ink);
      for (let j of [-5, 3]) {
        rect(c, x - 12, y + j, 24, 2, '#b36f50');
        rect(c, x - 12, y + j, 24, 1, gold);
      }
      for (let j = 0; j < 4; j++) rect(c, x - 10 + j * 6, y - 3, 3, 6, '#755052');
    }
    if (b.kind === 'oil') {
      disk(c, x, y, 13, 9, '#18132a');
      ring(c, x, y, 11, 7, '#9c5236');
      disk(c, x + 4, y - 3, 3, 1, '#f8a449');
    }
  }
  const lights = [];
  for (const b of g.cells) {
    const x = b.x * 24,
      y = b.y * 24;
    if (b.kind === 'shelf') {
      rect(c, x - 12, y - 20, 24, 32, ink);
      for (let j = 0; j < 3; j++) {
        rect(c, x - 12, y - 19 + j * 10, 24, 2, '#a26846');
        for (let i = 0; i < 7; i++) {
          const h = 4 + Math.floor(rnd() * 4);
          rect(
            c,
            x - 10 + i * 3,
            y - 10 + j * 10 - h,
            2,
            h,
            ['#af574e', '#466884', '#855b8a', '#569686'][Math.floor(rnd() * 4)],
          );
          rect(c, x - 10 + i * 3, y - 11 + j * 10, 2, 1, lemon);
        }
      }
    } else if (b.kind === 'wall') {
      rect(c, x - 12, y - 12, 24, 24, ink);
      slab(c, x - 12, y - 3, 24, 14, [p[3], p[0], p[1], ink], rnd);
      slab(c, x - 12, y - 15, 24, 12, [p[3], p[0], p[2], ink], rnd);
      if (!g.at(b.x, b.y + 1).solid) {
        rect(c, x - 12, y - 6, 24, 1, '#bb8552');
        if (Math.floor(b.x) % 4 === 1) {
          pillar(c, x, y, p);
          lights.push([x, y - 10]);
        } else if (l === 1 || (l === 0 && rnd() < 0.42)) foliage(c, x, y, 12, rnd, l === 1);
      }
      if (l === 2) {
        rect(c, x - 4, y - 12, 9, 24, '#713c38');
        rect(c, x - 2, y - 12, 3, 24, '#c1774d');
        rect(c, x - 2, y - 12, 1, 24, lemon);
        if (Math.floor(b.y) % 3 === 1) wheel(c, x, y, 10, p);
      } else if (l === 3 && Math.floor(b.y) % 4 === 1) {
        gem(c, x, y, 7, 16, ['#462074', '#8147b1', '#cd7fff', '#ffe9ff']);
        lights.push([x, y]);
      } else if (!g.at(b.x - 1, b.y).solid || !g.at(b.x + 1, b.y).solid) {
        if (Math.floor(b.y) % 4 === 1) {
          wheel(c, x, y, 9, p);
          lights.push([x, y]);
        }
      }
    } else if (b.kind === 'pillar') {
      pillar(c, x, y, p);
      lights.push([x, y - 9]);
    }
  }
  for (let [x, y] of lights) shine(c, x, y, 35, p[4], 0.24);
  // Pools of warm lamp light break up the cold stone.
  for (let b of g.cells) {
    const x = b.x * 24,
      y = b.y * 24;
    if (b.kind !== 'wall' || b.gate || b.x < 1 || b.x > g.w - 1) continue;
    if (g.at(b.x - 1, b.y).solid && g.at(b.x + 1, b.y).solid) continue;
    if (![3, 7, 11, 15].includes(Math.floor(b.y))) continue;
    rect(c, x - 4, y - 7, 9, 15, ink);
    rect(c, x - 3, y - 6, 7, 10, '#91482c');
    rect(c, x - 2, y - 5, 5, 8, '#ff9a39');
    rect(c, x - 1, y - 4, 3, 6, lemon);
    for (let i of [-7, 3]) rect(c, x - 5, y + i, 11, 2, gold);
    shine(c, x, y - 1, 43, '#ff6d21', 0.44);
  }
  for (let b of g.cells)
    if (b.solid && !g.at(b.x, b.y + 1).solid) {
      for (let j = 0; j < 12; j++)
        rect(c, b.x * 24 - 12, b.y * 24 + 12 + j, 24, 1, 'rgba(5,10,25,' + (0.38 - j * 0.03) + ')');
    }
  if (game.garden) {
    // Glass roof shadows, overgrown ribs, flowering vines.
    for (let x = -a.height; x < a.width; x += 96) {
      for (const d of [0, 3, 48]) line(c, x + d, 0, x + a.height + d, a.height, '#82f1cb20');
      line(c, x, 0, x - a.height, a.height, '#b0ffdb17');
    }
    for (const b of g.cells) {
      const x = b.x * 24,
        y = b.y * 24;
      if (b.bloom || b.kind === 'pillar' || (b.kind === 'wall' && !b.gate && rnd() < 0.6)) {
        for (let k = -1; k <= 1; k++) {
          let xx = x + k * 8,
            yy = y - 6 + rnd() * 7;
          for (let j = 0; j < 13; j++) {
            const angle = j * 2.4,
              dx = 10 * Math.cos(angle),
              dy = 8 * Math.sin(angle);
            poly(
              c,
              [
                [xx, yy],
                [xx + dx * 0.6 - dy * 0.25, yy + dy * 0.6 + dx * 0.25],
                [xx + dx, yy + dy],
                [xx + dx * 0.6 + dy * 0.25, yy + dy * 0.6 - dx * 0.25],
              ],
              ['#092d36', '#106046', '#3b9662'][j % 3],
            );
            line(c, xx, yy, xx + dx, yy + dy, j % 3 ? '#196044' : '#75b969');
          }
          if (k !== 0) {
            const col = rnd() < 0.6 ? '#ff7891' : '#ffe49b';
            for (let j = 0; j < 5; j++)
              disk(c, xx + Math.cos(j * 1.257) * 3, yy + Math.sin(j * 1.257) * 3, 2, 2, col);
            disk(c, xx, yy, 2, 2, '#b44846');
            rect(c, xx, yy - 1, 2, 2, lemon);
          }
        }
        if (b.kind === 'pillar')
          for (let j = 0; j < 4; j++) {
            const xx = x - 10 + j * 6,
              h = rnd() * 20 + 12;
            line(c, xx, y, xx, y + h, '#74b768');
            for (let i = 2; i < h; i += 3) rect(c, xx + (i % 2 ? -3 : 0), y + i, 4, 2, '#42af76');
          }
      }
    }
  }
  const shade = c.createLinearGradient(0, 0, 0, a.height);
  for (let [offset, col] of [
    [0, '#04091bec'],
    [0.15, '#060c1800'],
    [0.85, '#060c1800'],
    [1, '#04091bec'],
  ])
    shade.addColorStop(offset, col);
  rect(c, 0, 0, a.width, a.height, shade);
  return a;
}
function surface(c, b, g, t) {
  const x = b.x * 24,
    y = b.y * 24,
    ice = b.ice > 0,
    phase = Math.floor(t / 7 + b.i);
  if (ice || b.water > 0.012) {
    c.save();
    c.globalAlpha = ice ? 1 : clamp(b.water * 2, 0.23, 1);
    rect(c, x - 12, y - 12, 24, 24, ice ? '#58aacb' : b.deep ? '#0a3b64' : '#12628b');
    for (const [dx, dy] of [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ]) {
      const n = g.at(b.x + dx, b.y + dy);
      if (ice ? !n.ice : n.water < 0.02 || n.ice) {
        rect(
          c,
          x - 12 + (dx === 1 ? 22 : 0),
          y - 12 + (dy === 1 ? 22 : 0),
          dx ? 2 : 24,
          dy ? 2 : 24,
          ice ? '#d0fffd' : '#39add1',
        );
      }
    }
    for (let i = 0; i < 5; i++) {
      const xx = x - 11 + ((b.i * 37 + i * 17) % 17),
        yy = y - 9 + ((b.i * 5 + i * 13) % 19);
      if (ice) {
        line(c, xx, yy, xx + 5, yy - 4, i % 2 ? '#c6feff' : '#78ecf5');
        line(c, xx, yy, xx + 2, yy + 4, '#3280b6');
      } else
        rect(
          c,
          xx + Math.sin(i + phase * 0.43) * 2,
          yy,
          i + 2,
          1,
          (phase + i) % 7 === 0 ? '#6ee7f0' : b.deep ? '#185989' : '#278db1',
        );
    }
    c.restore();
    if (ice && phase % 10 === 0) star(c, x, y, 2, '#ffffff');
  }
  if (b.deep && !ice) {
    for (const side of [-1, 1])
      if (!g.at(b.x + side, b.y).deep) {
        const left = x + side * 11;
        rect(c, left, y - 12, 2, 24, '#60c8cb');
        rect(c, left - side * 2, y - 12, 2, 24, '#157390');
        for (let i = 0; i < 4; i++)
          rect(c, left - side * 4, y - 12 + ((t / 5 + i * 6) % 24), 2, 2, '#b7e7dd');
      }
  }
  if (b.kind === 'fracture') {
    if (b.solid) {
      slab(c, x - 12, y - 16, 24, 27, palettes[0], random(b.i));
      for (const [u, v, U, V] of [
        [-3, -15, 3, -9],
        [3, -9, -3, -4],
        [-3, -4, 3, -1],
        [3, -1, -1, 10],
        [-3, -4, -10, 1],
        [3, -1, 10, -4],
      ]) {
        line(c, x + u - 1, y + v, x + U - 1, y + V, ink);
        line(c, x + u, y + v, x + U, y + V, lemon);
      }
      shine(c, x, y, 13, gold, b.integrity < 26 ? 0.7 : 0.22);
    } else for (let i = -3; i <= 3; i++) rect(c, x + i * 3, y + Math.sin(i * 7) * 8, 3, 3, '#6c7782');
  }
  if (b.kettle) {
    ring(c, x, y, 10, 8, gold);
    for (const i of [-1, 0, 1]) line(c, x + i * 4, y + 2, x + i * 4 + 1, y - 3, lemon);
  }
  if (b.buried) {
    rect(c, x - 12, y - 8, 24, 16, '#6ac4d777');
    line(c, x - 9, y + 6, x + 2, y - 7, '#cefff7');
  }
  if (b.sluice) {
    ring(c, x, y, 11, 10, b.contact || wet(b) ? aqua : gold);
    if (!b.contact && !wet(b)) star(c, x, y, 3, lemon);
  }
  if (b.rod) {
    const phase = t % 360;
    disk(c, x, y + 1, 10, 5, ink);
    ring(c, x, y, 10, 5, gold);
    rect(c, x - 2, y - 21, 5, 22, '#955c41');
    rect(c, x, y - 22, 2, 22, lemon);
    gem(c, x, y - 22, 6, 10, ['#56357d', '#8961c9', '#cc91ff', '#fffeff']);
    ring(c, x, y, 13, 7, '#f4b6ff', 0, (phase / 360) * 6.28);
    if (phase > 280) {
      shine(c, x, y - 21, 28, '#c981ff', (phase - 280) / 100);
      star(c, x, y - 22, 4, '#fff');
    }
    if (phase < 13 && t >= 360) {
      let u = x;
      for (let j = 0; j < 24; j++) {
        const v = x + Math.sin(j * 17 + t * 0.45) * 9;
        line(c, u, y - 22 - j * 9, v, y - 31 - j * 9, '#fffbff');
        line(c, u + 1, y - 22 - j * 9, v + 1, y - 31 - j * 9, '#c38aff');
        u = v;
      }
      shine(c, x, y - 20, 34, '#b685ff', 0.75);
    }
  }
  if (b.source) {
    ring(c, x, y, 4 + (t % 30) / 4, 2 + (t % 30) / 7, aqua);
    rect(c, x, y - 16 + (t % 16), 2, 4, '#e0ffff');
  }
  if (b.kind === 'root' && !b.spent) {
    rect(c, x - 12, y - 12, 24, 24, '#301d2d');
    for (let i = 0; i < 6; i++) {
      let u = x - 11 + i * 4;
      line(c, u, y + 11, u + 7, y - 14, '#c87944');
      line(c, u + 1, y + 11, u + 8, y - 14, '#803936');
      line(c, u + 7, y + 7, u - 2, y - 12, '#ffa749');
    }
    foliage(c, x, y - 7, 12, random(b.i), false);
  }
  if (b.spent) disk(c, x, y, 11, 8, '#171525cc');
  if (b.gate && g.at(b.x, b.y).kind === 'wall') {
    rect(c, x - 12, y - 15, 24, 27, ink);
    disk(c, x, y - 12, 11, 10, ink);
    ring(c, x, y - 12, 11, 10, gold, Math.PI, Math.PI * 2);
    if (b.solid) {
      for (let i = -9; i <= 9; i += 6) rect(c, x + i, y - 14, 2, 25, '#976448');
      circuit(c, x, y, 6, lemon);
    } else {
      rect(c, x - 10, y - 12, 20, 23, '#19899c');
      star(c, x, y - 3, 5, aqua);
      shine(c, x, y, 32, aqua, 0.5);
    }
  }
  if (b.heal || (b.rune && !b.solid) || b.basin || b.plate || b.receiver || b.vent || b.cooled) {
    const color = b.heal
      ? '#69ffac'
      : b.vent
        ? '#ff682c'
        : b.basin
          ? '#4ecaff'
          : b.power || b.cooled
            ? aqua
            : lemon;
    if (!b.rune) {
      disk(c, x, y + 2, 12, 9, ink);
      disk(c, x, y, 11, 8, '#69463a');
      ring(c, x, y, 11, 8, gold);
      disk(c, x, y, 9, 6, '#142139');
      ring(c, x, y, 8, 6, color);
    }
    if (b.heal) {
      rect(c, x - 2, y - 12, 5, 13, color);
      rect(c, x - 6, y - 8, 13, 5, color);
    }
    if (b.rune) gem(c, x, y - 4 + Math.sin(t / 19) * 2, 5, 10, ['#9a441d', gold, lemon, '#fff']);
    if (b.basin) {
      disk(c, x, y, 7, 5, ice ? '#c2ffff' : wet(b) ? '#38daff' : '#0a172a');
      if (!b.filled) {
        c.drawImage(drop, x - 12, y - 30 + Math.round(Math.sin(t / 17) * 2));
        star(c, x, y, 2, lemon);
      }
    }
    if (b.receiver) {
      wheel(c, x, y - 3, 8, [0, 0, 0, ink, color]);
      star(c, x, y - 5, 4, color);
    }
    if (b.plate) circuit(c, x, y, 6, color);
    if (b.vent || b.cooled) for (let i = -5; i <= 5; i += 3) rect(c, x + i, y - 4, 2, 8, color);
    shine(c, x, y - 4, 22, color, 0.28);
  }
  if (b.charge > 0.1) {
    let yy = y;
    for (let i = -12; i < 12; i += 4) {
      let dy = y + Math.sin(phase * 4 + i) * 6;
      line(c, x + i, yy, x + i + 4, dy, '#fff');
      yy = dy;
    }
    shine(c, x, y, 20, '#b765ff', 0.7);
  }
  if (b.fire || (b.vent && b.temp > 35)) {
    for (let i = -2; i <= 2; i++) {
      const h = 8 + Math.sin(t * 0.2 + i * 4) * 6;
      poly(
        c,
        [
          [x + i * 4 - 4, y + 4],
          [x + i * 4 + 2, y - h - 6],
          [x + i * 4 + 4, y + 4],
        ],
        '#ff5128',
      );
      disk(c, x + i * 4, y, 2, Math.ceil(h / 2), '#ffcf47');
    }
    shine(c, x, y - 6, 24, '#ff5c12', 0.6);
  }
  if (b.steam > 0.02) {
    c.save();
    c.globalAlpha = Math.min(0.62, b.steam);
    for (let i = 0; i < 3; i++)
      disk(c, x + Math.sin(i * 3 + t * 0.06) * 7, y - ((t / 3 + i * 7) % 21), 7, 6, '#d5faff');
    c.restore();
  }
}
let drop;
function crate(c, x, y) {
  rect(c, x - 11, y - 15, 23, 26, ink);
  rect(c, x - 10, y - 14, 21, 23, '#874632');
  for (let j = 0; j < 5; j++) rect(c, x - 9 + j * 4, y - 12, 3, 18, '#b76738');
  for (let d of [-1, 1]) {
    rect(c, x - 10, y - 3 + d * 10, 21, 2, gold);
    line(c, x - 8, y - 3 + 8 * d, x + 8, y - 3 - 8 * d, lemon);
    for (let s of [-1, 1]) {
      rect(c, x - 2 + d * 8, y - 5 + s * 9, 5, 5, '#384153');
      rect(c, x + d * 8, y - 3 + s * 9, 2, 2, lemon);
    }
  }
}
export function render(c, game, camera, aim, particles, quality) {
  const { grid: g, time: t, level: l, p } = game;
  if (!drop) drop = icon(0);
  if (camera.grid !== g) {
    camera.grid = g;
    camera.cache = scenery(game);
  }
  const w = c.canvas.width,
    h = c.canvas.height,
    X = Math.round(camera.x),
    Y = Math.round(camera.y);
  rect(c, 0, 0, w, h, ink);
  c.save();
  c.translate(-X, -Y);
  c.drawImage(camera.cache, 0, 0);
  for (const b of g.cells)
    if (b.x * 24 >= X - 18 && b.y * 24 >= Y - 20 && b.x * 24 < X + w + 18 && b.y * 24 < Y + h + 35)
      surface(c, b, g, t);
  for (const a of game.foes)
    if (a.wind) {
      const x = a.x * 24,
        y = a.y * 24,
        r = a.reach * 24;
      ring(c, x, y, 12 + a.wind * 0.2, 6 + a.wind * 0.12, '#ff805f');
      const count = a.type === 'regulator' ? [0, 5, 9, 13][game.phase] : 1;
      for (let i = 0; i < count; i++) {
        const dir = a.face + (i - (count - 1) / 2) * (game.phase === 3 ? 0.48 : 0.24);
        for (let j = 10; j < r; j += 5) {
          const n = point(a, j / 24, dir);
          if (g.at(n.x, n.y).solid) break;
          rect(c, n.x * 24, n.y * 24, 3, 2, '#ff876a');
        }
      }
      star(c, x, y - 32, 3, '#ffce7c');
    }
  if (aim) {
    const s = spell(game.slots[game.slot]),
      dir = towards(p, aim),
      len = Math.min(s.range, distance(p, aim));
    const dest = point(p, len, dir),
      col = colors[s.e];
    for (let i = 12; i < len * 24; i += 6)
      rect(c, p.x * 24 + i * Math.cos(dir), p.y * 24 + i * Math.sin(dir), 2, 2, col);
    const x = dest.x * 24,
      y = dest.y * 24;
    if (s.f === 1) {
      ring(c, p.x * 24, p.y * 24, s.radius * 24, s.radius * 24, col, dir - s.angle, dir + s.angle);
    } else if (s.f === 3) ring(c, p.x * 24, p.y * 24, s.radius * 24, s.radius * 24, col);
    else {
      ring(c, x, y, 6, 6, col);
      star(c, x, y, 2, '#fff');
    }
  }
  for (const a of [...game.crates, ...game.foes, p].sort((a, b) => a.y - b.y)) {
    const x = Math.round(a.x * 24),
      y = Math.round(a.y * 24);
    if (x < X - 30 || x > X + w + 30 || y < Y - 20 || y > Y + h + 40) continue;
    disk(c, x, y + 2, a.r * 24 + 4, 5, '#020b1f99');
    if (a.type === 'crate') {
      if (a.material === 'iron') {
        rect(c, x - 11, y - 15, 23, 26, ink);
        for (let i = -2; i <= 2; i++)
          rect(
            c,
            x - 9,
            y - 13 + (i + 2) * 4,
            19,
            4,
            ['#caf0f2', '#87a7bb', '#6386a0', '#4e627f', '#304762'][i + 2],
          );
        for (let d of [-1, 1]) {
          rect(c, x - 10, y - 4 + 10 * d, 21, 2, '#b6d6df');
          for (let k of [-1, 1]) disk(c, x + k * 8, y - 3 + d * 9, 1, 1, gold);
        }
        disk(c, x, y - 3, 7, 7, ink);
        ring(c, x, y - 3, 6, 6, a.magnet ? aqua : gold);
        poly(
          c,
          [
            [x + 1, y - 8],
            [x - 4, y - 2],
            [x, y - 2],
            [x - 1, y + 2],
            [x + 4, y - 4],
            [x, y - 4],
          ],
          a.magnet ? aqua : lemon,
        );
        if (a.magnet) {
          shine(c, x, y - 3, 22, '#4cd4ff', 0.4);
          for (const d of [-1, 1])
            ring(c, x, y - 3, 14 + (t % 10) * 0.4, 11, aqua, (d * Math.PI) / 2 + 1, (d * Math.PI) / 2 + 2);
        }
      } else {
        crate(c, x, y + (g.at(a.x, a.y).deep ? Math.round(Math.sin(t / 10) * 2) : 0));
        if (a.burn) {
          for (let i = -2; i <= 2; i++)
            poly(
              c,
              [
                [x + i * 4 - 3, y - 6],
                [x + i * 4 + 1, y - 19 + Math.sin(i + t / 5) * 6],
                [x + i * 4 + 3, y - 6],
              ],
              i % 2 ? '#ff6032' : lemon,
            );
          shine(c, x, y - 13, 20, '#ff6720', 0.45);
        }
      }
      continue;
    }
    const hero = a === p,
      angle = a.cast ? a.face : hero && aim ? towards(a, aim) : a.face;
    const dir =
      Math.abs(Math.sin(angle)) > 0.71 ? (Math.sin(angle) > 0 ? 0 : 3) : Math.cos(angle) > 0 ? 1 : 2;
    const mode = a.flash
      ? 'hit'
      : a.dash
        ? 'dash'
        : a.cast
          ? 'cast'
          : a.wind
            ? 'wind'
            : a.lunge || a.release
              ? 'attack'
              : a.moving || (!hero && a.alert)
                ? 'move'
                : 'idle';
    const f = a.cast
      ? Math.floor((15 - a.cast) / 4)
      : hero && a.moving
        ? Math.floor(a.walk) % 6
        : Math.floor(t / (a.wind ? 4 : hero ? 16 : 8)) % 6;
    if (hero) {
      if (quality) shine(c, x, y - 9, 32, '#23cccb', 0.26);
      ring(c, x, y + 1, 11, 5, '#6affd6');
      if (wet(g.at(a.x, a.y))) ring(c, x, y, 9 + (t % 18) * 0.5, 5 + (t % 18) * 0.26, aqua);
    }
    if (a.dash) c.globalAlpha = 0.55;
    c.drawImage(sprite(a.type, dir, f, mode), x - 24, y - 37);
    c.globalAlpha = 1;
    if (!hero && a.hp < a.max) {
      rect(c, x - 10, y + 7, 21, 4, ink);
      rect(c, x - 9, y + 8, (19 * a.hp) / a.max, 2, '#f57b61');
    }
    if (a.damp) rect(c, x + 9, y - 11, 2, 4, '#67e9ff');
    if (a.stun || a.chill) star(c, x, y - 32, 2, a.stun ? lemon : aqua);
  }
  for (const b of game.shots) {
    const x = b.x * 24,
      y = b.y * 24,
      col = b.enemy ? '#ff5534' : colors[b.s.e],
      r = b.fuse ? 7 : b.s.f === 2 ? 5 : 3;
    if (!b.fuse) line(c, x, y, x - 10 * Math.cos(b.t), y - 10 * Math.sin(b.t), col);
    disk(c, x, y, r, r, col);
    star(c, x, y, 2, '#fff');
    shine(c, x, y, 14, col, 0.55);
  }
  for (const z of game.zones) {
    const n = z.age % 22;
    if (n > 14) continue;
    c.globalAlpha = 1 - n / 15;
    const r = z.s.radius * 24 * (0.3 + n / 19);
    ring(
      c,
      z.x * 24,
      z.y * 24,
      r,
      r,
      colors[z.s.e],
      z.s.f === 1 ? z.t - z.s.angle : 0,
      z.s.f === 1 ? z.t + z.s.angle : 6.29,
    );
    c.globalAlpha = 1;
  }
  for (const b of particles) {
    c.globalAlpha = clamp(b.life / 10, 0, 1);
    if (b.n) {
      c.font = 'bold 10px monospace';
      c.fillStyle = ink;
      c.fillText(b.n, b.x + 1, b.y + 1);
      c.fillStyle = '#fff5cc';
      c.fillText(b.n, b.x, b.y);
    } else if (b.e === 2) line(c, b.x, b.y, b.x - b.vx * 3, b.y - b.vy * 3, b.color);
    else if (b.e === 1) star(c, b.x, b.y, 1, b.color);
    else rect(c, b.x, b.y, 2, b.e === 3 ? 4 : 2, b.color);
  }
  c.globalAlpha = 1;
  c.restore();
  if (quality) {
    const vignette = c.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, w * 0.56);
    vignette.addColorStop(0, '#06112400');
    vignette.addColorStop(1, '#030a23a6');
    rect(c, 0, 0, w, h, vignette);
  }
  const guide = game.guidance();
  if (guide) {
    let x = guide.x * 24 - X,
      y = guide.y * 24 - Y;
    const dx = x - w / 2,
      dy = y - h / 2;
    if (x < 10 || x > w - 10 || y < 32 || y > h - 40) {
      const q = Math.min((w / 2 - 19) / Math.abs(dx), (h / 2 - 49) / Math.abs(dy));
      x = w / 2 + dx * q;
      y = h / 2 + dy * q;
      const dir = Math.atan2(dy, dx);
      disk(c, x, y, 7, 7, ink);
      ring(c, x, y, 7, 7, gold);
      poly(
        c,
        [0, 2.45, -2.45].map((a) => [x + Math.cos(dir + a) * 5, y + Math.sin(dir + a) * 5]),
        lemon,
      );
    } else if (!guide.type && guide !== game.pool && guide !== game.exit) {
      const yy = y - 18 + Math.sin(t / 13) * 2;
      for (let d of [-1, 1]) for (let i = 0; i <= 1; i++) line(c, x - 4 * d, yy - 4 + i, x, yy + i, lemon);
    }
  }
  if (game.garden)
    for (let i = 0; i < 42 + quality * 22; i++) {
      const y = (i * 53 + t * (2 + (i % 2))) % h,
        x = (i * 157 + w - ((y * 0.35) % w)) % w;
      line(c, x, y, x - 2, y + 6, '#a4e6ff66');
    }
  for (let i = 0; i < quality * 24; i++) {
    const x = (i * 107 + t * 0.09) % w,
      y = (i * 61 + h - ((t * 0.16) % h)) % h;
    rect(c, x, y, 1, 1, palettes[l][4] + '99');
  }
}
