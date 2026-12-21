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
import { colors } from './fields.mjs';
const cloth = {
  k: ink,
  d: '#142341',
  b: '#1e4561',
  t: '#097885',
  u: '#12b5b1',
  v: '#64f2cf',
  w: '#eeffe9',
  o: '#8e473d',
  a: gold,
  y: lemon,
  s: '#ffbb7b',
  h: '#602e34',
};
const metal = {
  k: ink,
  d: '#293249',
  b: '#515b70',
  t: '#858b99',
  u: '#a0d1d4',
  o: '#733948',
  a: '#b86039',
  y: '#ffac46',
  w: '#ffeb99',
  v: aqua,
};
const hood =
  '......kkkkkk..../....kktttuuvk.../...ktuuuvvtkk.../..kbuuttuuuk..../.kbttttuuuvuk.../.kbtuuuvvvvuuk../.kbuuubdddduuk../.kttbdkkkkkdbtk./.ktbdkykkkykdbk./.ktbdkwkkkwkdbk./..ktbdkkkkkdbk../...kbttbbbttk...';
const side =
  '..kkkkkkkk....../.kuvuuuutkk...../..kkbtuuvvuk..../...kbttttuuvk.../..kbttttttuuvk../..kbttuttuuuvuk./..kbtuttuvbbbdk./..kbtutuubkkkdk./..kdtutuukkkwyk./..kdttttbkkkwyk./...kdbttbkkkdk../....kdbbbtttk...';
const back =
  '...kkkkkkk....../..ktuvvvuukk..../..kktttttuukk.../...kbtuuuttuuk../..kbtuuuttttuk../.kbtuuuttttttuk./.kbtuttttttttuk./.kbtuttttttttbk./.kbbttttttttbbk./.kbbbttttttbbbk./..kbbbbbbbbbbk../...kkbbbbbbkk...';
function hero(c, dir, f, mode) {
  const cast = mode === 'cast',
    run = mode === 'move',
    dash = mode === 'dash';
  const stride = run ? [0, 2, 1, 0, -2, -1][f % 6] : 0;
  let bob = (run && Math.abs(stride) > 1 ? -1 : f % 4 === 3 ? 1 : 0) + (dash ? 3 : 0);
  if (dir === 2) {
    c.translate(48, 0);
    c.scale(-1, 1);
  }
  const dx = dir === 0 || dir === 3 ? 0 : 1;
  for (let i of [-1, 1]) {
    const x = 24 + i * (3 + stride * dx),
      y = 35 + Math.min(0, stride * i);
    rect(c, x - 2, y - 3, 5, 7, ink);
    rect(c, x - 1, y, 4, 2, '#9e5440');
    rect(c, x - 1, y, 3, 1, gold);
  }
  c.translate(dash ? 3 : 0, bob);
  const wind = (dash ? 6 : 0) + (f % 3);
  poly(
    c,
    [
      [21, 20],
      [25, 25],
      [14 - wind, 30],
      [8 - wind, 28],
      [12 - wind, 26],
      [8 - wind, 24],
      [15 - wind, 25],
    ],
    ink,
  );
  poly(
    c,
    [
      [21, 21],
      [24, 24],
      [14 - wind, 29],
      [10 - wind, 28],
      [14 - wind, 27],
      [11 - wind, 25],
      [16 - wind, 26],
    ],
    '#ce5032',
  );
  line(c, 13 - wind, 26, 20, 24, '#ff9947');
  stamp(
    c,
    15,
    22,
    '....kkkkkkkk....../...koaaaaaayk...../..kbkyyyyyykbk..../..ktbdttttdbtk..../.kutbkayykdbtuk.../.ktbdaaaaaadbbk.../ktbbbooyyoobtbtk../ktbbttbddbttbbtk../kbbttbddddbtbbbk../kbttbbddddbbttbk../ktyybbkddkbbyytk../kbbbyykddkyybbbk../kkbbbdkkkkdbbbkk../..kkk......kkk....',
    cloth,
  );
  if (dir === 3)
    stamp(c, 18, 25, 'ttttuutttttt/btttuvuttttb/bbtttyttttbb/dbbtywyttbbd/dbbttytttbbd/ddbbttttbbdd', cloth);
  stamp(c, 16, 11, dir === 0 ? hood : dir === 3 ? back : side, cloth);
  const a = cast ? [1, 4, 6, 3][f % 4] : 0;
  let x = dir === 0 ? 29 : 30 + a,
    y = dir === 3 ? 20 - a : dir === 0 ? 28 + a : 26 - a * 0.5;
  line(c, 29, 26, x + 2, y + 3, gold);
  stamp(c, x - 1, y - 1, '..kkk../.kywak./kyooyak/kwyvyok/koyyyok/.kooak./..kkk..', cloth);
  if (cast) star(c, x + 3, y + 2, 2, aqua);
}
function monster(c, type, f, mode) {
  const wind = mode === 'wind',
    attack = mode === 'attack',
    step = [0, 1, 2, 1, 0, -1][f % 6];
  c.translate(24, 35 + (wind ? 2 : attack ? -4 : 0));
  if (type === 'crawler') {
    for (const d of [-1, 1])
      for (let j = 0; j < 3; j++) {
        let x = d * (9 + (j % 2) * 3),
          y = -8 + j * 3 + (j === 1 ? -step : step) * d;
        line(c, 0, -6, x, y, ink);
        rect(c, x - 1, y, 3, 5, ink);
        rect(c, x, y, 1, 4, '#73b5c2');
        rect(c, x - 1, y - 1, 3, 2, '#4c7294');
      }
    stamp(
      c,
      -10,
      -16 + (step > 0 ? 1 : 0),
      '.......kkkkkk......./.....kkuuuuuukk...../...kkutttbbtttukk.../..kutttbvkkvbtttuk../.kutttbvbbbbvbtttuk./.ktttbvbtbbtbvbtttk./kuttbvbtuuuutbvbtttk/kttbvbtubddbutbvbttk/kbbvbttbddddbtbbvbbk/kdvbbbbkkkkkkbbbbvdk/.kbbddkkvvvvkkddbbk./.kddkkkvvwwvvkkkddk./..kk.tkkkkkkkkt.kk../.....uk......ku.....',
      metal,
    );
  } else if (type === 'wisp') {
    for (let j = 0; j < 5; j++) {
      const x = Math.sin(f + j * 3) * 5;
      disk(c, x, -19 - j * 2 - step, 4 - j * 0.6, 4, '#482035');
      rect(c, x, -21 - j * 2 - step, 2, 4, '#e65026');
    }
    c.translate(0, step);
    stamp(
      c,
      -8,
      -21,
      '....k......k..../...kak....kak.../..koyyk..kyyok../..kaoookkoo oak../.kodddoaoodddok./koddkddyyddkddok/koddkkywwykkddok/.kddkywwwwykddk./.kddywwwwwwyddk./..kodywwwwydok../..kaodywwydoak../...kyooyyooyk.../....kkayyak...../......kyk.......'.replace(
        ' ',
        '',
      ),
      metal,
    );
    shine(c, 0, -12, 11, '#ff5010', 0.55);
  } else if (type === 'stalker') {
    const glass = { ...metal, b: '#5a3596', t: '#995ce3', u: '#eeb8ff', v: '#ff5998' };
    for (let d of [-1, 1]) {
      const x = d * (10 + step);
      poly(
        c,
        [
          [d * 3, -13],
          [x, -22],
          [x + d * 3, -6],
          [x - d * 3, 2],
        ],
        '#582988',
      );
      line(c, x, -22, x + d * 3, -6, '#bd7ff8');
      line(c, x + d * 3, -6, x - d * 3, 2, '#e5aeff');
      line(c, 0, -8, d * 6, step * d, ink);
    }
    stamp(
      c,
      -7,
      -28 + step,
      '.u...........u./.tu.........ut./.tbu..u....ub../.tbbuttu..utt../..tbbuttutbbt../..utbbtttbbtu../...utbbbbbtu.../...ktubbb utk.../...kdkbbb kdk.../...kvvkkkvvk.../....kwvvvwk..../....kbbvbbk..../...ktbbdbbtk.../..ktbbuvub btk../..ubbuwvwubbu../..bbbtuvutbbb../...dbbtvtbbd.../....dbbtbbd..../.....dbbbd...../......ktk......'.replaceAll(
        ' ',
        '',
      ),
      glass,
    );
  } else if (type === 'warden') {
    for (const d of [-1, 1]) {
      rect(c, d * 5 - 3, -6, 7, 8, ink);
      rect(c, d * 5 - 2, -5 + step * d, 5, 4, '#89504b');
      for (let j = 0; j < 4; j++) {
        disk(c, d * 10, -20 + j * 3, 5, 3, ink);
        disk(c, d * 10, -21 + j * 3, 5, 2, '#a34d32');
        rect(c, d * 10 - 3, -22 + j * 3, 7, 1, lemon);
      }
    }
    stamp(
      c,
      -9,
      -27,
      '......kkkkkk....../.....kawwwyak...../....kyaaaaayak..../....kyaoooaayk..../....kookkkkook..../....kkkvvvvkkk..../..kkkadddddaakkk../.kyaooyaaayooayak./kyyabbbbybbbbaayyk/kaabbdkyyykdbbbaak/kobbddkywykdddbbok/.kbbddkyyykdddbbk./..kdbbbbybbbbbdk../..kaoobbbbbbooak../...kyyaaaaaayyk.../...kooyywwyyook.../...kkkkoaaokkkk.../.......kkkk.......',
      metal,
    );
    c.translate(wind ? -4 : 0, step);
    stamp(
      c,
      2,
      -16,
      '....kyyk..../..kkyaaykk../kkyabbbbaykk/kyabddddbayk/kabddttddbak/kabdtvvt dbak/kabddttddbak/kabddddddbak/kabddddddbak/.kabbddbbak./..kabaabayk../...kyaayk.../....kyyk....'.replace(
        ' ',
        '',
      ),
      metal,
    );
  } else {
    c.translate(0, -14 + step);
    for (let i = 0; i < 8; i++) {
      let t = ((i + f / 6) * Math.PI) / 4,
        x = Math.cos(t) * 18,
        y = Math.sin(t) * 15;
      disk(c, x, y, 5, 5, ink);
      disk(c, x, y, 4, 4, '#a5593d');
      disk(c, x, y - 1, 3, 3, gold);
      disk(c, x, y, 2, 2, '#40203c');
      rect(c, x - 1, y - 2, 3, 2, lemon);
    }
    ring(c, 0, 0, 15, 13, lemon);
    ring(c, 0, 0, 13, 11, gold);
    gem(c, 0, 0, 9, 19, ['#50205a', '#a3318e', '#ff6eaf', '#fff6da']);
    shine(c, 0, 0, 18, '#eb2260', 0.4);
  }
}
const frames = new Map();
export function sprite(type, dir, f, mode) {
  const key = [type, dir, f, mode].join();
  if (!frames.has(key)) {
    const a = canvas(48, 48),
      c = ctx(a);
    if (type === 'hero') hero(c, dir, f, mode);
    else monster(c, type, f, mode);
    if (mode === 'hit') {
      c.globalCompositeOperation = 'source-atop';
      rect(c, 0, 0, 48, 48, '#fff5daaa');
    }
    frames.set(key, a);
  }
  return frames.get(key);
}
export function icon(id) {
  const a = canvas(24, 24),
    c = ctx(a),
    color = colors[id] || lemon;
  shine(c, 12, 12, 12, color, 0.2);
  if (id === 0) {
    poly(
      c,
      [
        [12, 1],
        [20, 14],
        [19, 19],
        [14, 22],
        [9, 22],
        [4, 18],
        [4, 14],
      ],
      '#1573bf',
    );
    disk(c, 12, 15, 7, 6, '#32bbff');
    poly(
      c,
      [
        [12, 2],
        [13, 11],
        [6, 15],
      ],
      '#80eeff',
    );
    line(c, 7, 14, 10, 9, '#fff');
    rect(c, 7, 14, 2, 3, '#fff');
    line(c, 11, 20, 16, 19, aqua);
  } else if (id === 1) {
    for (let i = 0; i < 6; i++) {
      const t = (i * Math.PI) / 3 + Math.PI / 2;
      for (const d of [-1, 1])
        line(
          c,
          12 + Math.cos(t) * 6,
          12 + Math.sin(t) * 6,
          12 + 9 * Math.cos(t + d * 0.42),
          12 + 9 * Math.sin(t + d * 0.42),
          aqua,
        );
      line(c, 12, 12, 12 + 10 * Math.cos(t), 12 + 10 * Math.sin(t), '#edffff');
    }
    disk(c, 12, 12, 2, 2, '#fff');
  } else if (id === 2) {
    poly(
      c,
      [
        [15, 1],
        [4, 14],
        [11, 14],
        [7, 23],
        [21, 9],
        [14, 10],
        [19, 1],
      ],
      '#ad60fa',
    );
    poly(
      c,
      [
        [16, 1],
        [6, 13],
        [13, 12],
        [9, 21],
        [19, 10],
        [12, 11],
      ],
      '#fff4ff',
    );
    star(c, 5, 5, 1, color);
    star(c, 19, 18, 1, color);
  } else if (id === 3) {
    poly(
      c,
      [
        [10, 1],
        [17, 7],
        [17, 12],
        [20, 9],
        [21, 16],
        [17, 21],
        [10, 22],
        [4, 18],
        [4, 9],
        [7, 13],
        [12, 6],
      ],
      '#f44524',
    );
    poly(
      c,
      [
        [11, 7],
        [16, 13],
        [18, 18],
        [14, 21],
        [9, 21],
        [6, 17],
      ],
      '#ff9d20',
    );
    poly(
      c,
      [
        [12, 12],
        [15, 18],
        [13, 21],
        [9, 20],
      ],
      '#fff49a',
    );
  } else if (id === 4) {
    for (let i = 0; i < 3; i++)
      for (const d of [-1, 1])
        for (let j = 0; j < 3; j++)
          (line(c, 3 + i * 6 + j, 5, 10 + i * 6 + j, 12, color),
            line(c, 10 + i * 6 + j, 12, 3 + i * 6 + j, 19, color));
  } else if (id === 5) {
    disk(c, 15, 9, 4, 4, color);
    for (let j = 0; j < 3; j++) line(c, 3 + j * 3, 16 + j * 2, 13 + j * 2, 6 + j * 2, color);
  } else if (id === 6) {
    for (let i = 0; i < 5; i++) line(c, 12, 20, 3 + i * 4, 7 - Math.sin(i * 0.8) * 4, color);
  } else if (id === 7) {
    ring(c, 12, 12, 8, 8, color);
    disk(c, 12, 12, 4, 4, color);
  } else if (id === 8) {
    ring(c, 12, 12, 9, 9, color);
    star(c, 12, 12, 5, color);
  } else if (id === 9) for (let i of [9, 14]) rect(c, 5, i, 14, 2, color);
  else if (id === 10) {
    ring(c, 12, 12, 6, 6, color);
    star(c, 12, 12, 9, color);
  } else if (id === 11) for (const x of [6, 12, 18]) star(c, x, x === 12 ? 7 : 14, 2, color);
  else if (id === 12) for (const x of [8, 16]) ring(c, x, 12, 5, 4, color);
  else if (id === 13) {
    for (let d of [-1, 1]) {
      line(c, 12, 7, 12 + d * 9, 4, color);
      rect(c, 12 + d * 9, 4, 1, 14, color);
      line(c, 12, 20, 12 + d * 9, 17, color);
      rect(c, 12 + d * 5, 9, 2, 6, color);
    }
    rect(c, 12, 7, 1, 14, color);
  } else if (id === 14) {
    for (const x of [7, 14]) rect(c, x, 5, 4, 14, color);
  } else if (id === 15) {
    for (const x of [4, 19])
      for (const y of [4, 19]) {
        rect(c, x === 4 ? 4 : 14, y, 6, 2, color);
        rect(c, x, y === 4 ? 4 : 15, 2, 6, color);
      }
  } else if (id === 16) {
    for (let j = 0; j < 3; j++) line(c, 6, 18 + j, 17, 7 + j, color);
    line(c, 15, 7, 20, 3, '#fff');
    line(c, 5, 14, 11, 20, color);
    rect(c, 3, 20, 3, 3, color);
  } else if (id === 17) {
    ring(c, 12, 12, 6, 6, color);
    for (let i = 0; i < 8; i++)
      disk(c, 12 + 7 * Math.cos(i * 0.785), 12 + 7 * Math.sin(i * 0.785), 1, 1, color);
    disk(c, 12, 12, 2, 2, color);
  } else if (id === 18) {
    rect(c, 9, 4, 7, 2, color);
    rect(c, 10, 6, 1, 5, color);
    rect(c, 14, 6, 1, 5, color);
    line(c, 10, 10, 4, 19, color);
    line(c, 14, 10, 20, 19, color);
    rect(c, 4, 19, 17, 1, color);
    rect(c, 8, 15, 9, 3, aqua);
  }
  return a;
}
