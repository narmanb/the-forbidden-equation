import { helpPages } from './help.mjs';
import { Game, available, body } from './game.mjs';
import { areas, tips, notes } from './rooms.mjs';
import {
  spell,
  starters,
  elements,
  forms,
  mods,
  colors,
  clamp,
  effects,
  towards,
  distance,
  point,
} from './fields.mjs';
import { canvas, ctx, shine, rect, star } from './pixels.mjs';
import { icon, sprite } from './art.mjs';
import { render } from './scene.mjs';
import { logo, landscape } from './vista.mjs';

const $ = (s) => document.querySelector(s),
  ui = $('#ui'),
  screenCanvas = $('#screen'),
  view = ctx(screenCanvas);
const icons = Array.from({ length: 19 }, (_, i) => icon(i).toDataURL());
const img = (i) => `<img alt="" src="${icons[i]}">`;
const btn = (id, label, i, style = '') =>
  `<button type="button" data-act="${id}" class="${style}" aria-label="${label || id}">${i == null ? '' : img(i)}${label}</button>`;
const keyName = 'equation.v1';
let settings = { volume: 45, quality: 1, reduce: false, dead: 16, assist: true, debug: false };
let saved = null,
  warning = '',
  game,
  mode = 'home',
  lastMenu,
  log = false,
  edit,
  selected = 0,
  notice = '',
  until = 0;
const touch = navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches;
const keys = new Set(),
  pointers = new Map(),
  camera = {},
  particles = [];
let aim,
  moveX = 0,
  moveY = 0,
  dash = false,
  holding = false,
  ac,
  shake = 0,
  stop = 0;
function save() {
  try {
    localStorage.setItem(keyName, JSON.stringify({ version: 1, settings, saved }));
  } catch {
    warning = 'Storage blocked · session only';
  }
}
try {
  const data = JSON.parse(localStorage.getItem(keyName) || 'null');
  if (data) {
    const s = data.saved,
      o = data.settings;
    if (
      data.version !== 1 ||
      !Number.isInteger(o.quality) ||
      o.quality < 0 ||
      o.quality > 2 ||
      !(o.volume >= 0 && o.volume <= 100) ||
      !(o.dead >= 0 && o.dead <= 45) ||
      (s &&
        (!Number.isInteger(s.level) ||
          s.level < 0 ||
          s.level > 4 ||
          !Array.isArray(s.slots) ||
          s.slots.length !== 4 ||
          !s.slots.every(
            (row) =>
              Array.isArray(row) &&
              row.length === 3 &&
              row.every((v, i) => Number.isInteger(v) && v >= 0 && available(s.level, i, v)),
          )))
    )
      throw Error();
    saved = s;
    settings = { ...settings, ...o };
  }
} catch {
  warning = 'Unreadable save · defaults restored';
}
save();
function checkpoint() {
  if (game && !game.sandbox && !game.garden) {
    saved = { level: game.level, slots: game.slots, won: game.state === 'won' };
    save();
  }
}
const sounds = {
  Cast: [410, 820, 0.09],
  Hit: [140, 45, 0.12],
  Impact: [215, 75, 0.1],
  Doused: [630, 90, 0.15],
  Frozen: [1180, 1780, 0.22],
  Ignition: [65, 215, 0.3],
  Powered: [600, 1200, 0.35],
  Steam: [400, 50, 0.26],
  Dodge: [110, 370, 0.1],
  Aim: [185, 260, 0.32],
  Checkpoint: [392, 784, 0.48],
  Dry: [160, 90, 0.08],
  Select: [540, 740, 0.07],
  Shatter: [200, 28, 0.22],
  Cooled: [840, 1420, 0.28],
};
function unlock() {
  try {
    ac ??= new AudioContext();
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  } catch {}
}
function sound(id, e = 0) {
  if (!ac || !settings.volume || !sounds[id]) return;
  const [a, b, d] = sounds[id],
    o = ac.createOscillator(),
    gain = ac.createGain(),
    now = ac.currentTime;
  o.type = ['Hit', 'Ignition', 'Shatter'].includes(id) ? 'sawtooth' : id === 'Aim' ? 'square' : 'triangle';
  const pitch = id === 'Cast' || id === 'Impact' ? 1 + e * 0.23 : 1;
  o.frequency.setValueAtTime(a * pitch, now);
  o.frequency.exponentialRampToValueAtTime(b * pitch, now + d);
  gain.gain.setValueAtTime(0.00065 * settings.volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + d);
  o.connect(gain).connect(ac.destination);
  o.start();
  o.stop(now + d);
}
function toast(s, d = 2200) {
  notice = s;
  until = performance.now() + d;
}
function clearInput() {
  keys.clear();
  pointers.clear();
  holding = dash = false;
  moveX = moveY = 0;
  aim = null;
  document.querySelectorAll('.stick div').forEach((a) => (a.style.transform = ''));
}
const guide = Object.entries(helpPages(touch));
let chapter = 0;
function show(m) {
  clearInput();
  mode = m;
  const settingsButtons = btn('settings', '', 17) + btn('fullscreen', '', 15);
  const row = (...items) => '<div class="row">' + items.join('') + '</div>';
  const modal = (title, body, cl = '') =>
    `<div class="shade"><section class="panel ${cl}"><h2>${title}</h2>${body}</section></div>`;
  let html = '';
  if (m === 'home') {
    html = `<section class="home"><img class="logo" alt="The Forbidden Equation" src="${logo().toDataURL()}">${saved ? btn('continue', saved.won ? 'Replay boss' : 'Continue', 16, 'primary') : ''}${btn('new', 'New game', 16, saved ? '' : 'primary')}${btn('gardens', 'Storm Gardens', 2)}${btn('sandbox', 'Sandbox', 18)}</section><div class="corner">${btn('help', 'Help', 13)}${settingsButtons}</div>`;
  } else if (m === 'play') {
    const s = spell(game.slots[game.slot]);
    html = `<div class="hud"><img class="avatar" alt="" src="${sprite('hero', 0, 0, 'idle').toDataURL()}"><div class="bars"><div class="bar"><i id="life"></i><span id="hp"></span></div><div class="bar"><i id="blue"></i><span id="mp"></span></div></div></div>
 <div class="quest"><b>◆ ${areas[game.level]} ◆</b><div id="objective"></div></div>
 <div class="tools">${game.sandbox || game.garden ? btn('log', 'Log') : ''}${btn('fullscreen', '', 15)}${btn('pause', '', 14)}</div>
 <div class="slots">${game.slots.map(([e], i) => `<button aria-label="Slot ${i + 1} ${elements[e]}" data-act="slot${i}" class="${i === game.slot ? 'on' : ''}">${img(e)}<small>${i + 1}</small></button>`).join('')}${btn('builder', '', 13)}</div>
 <div class="spellname">${s.name} · <span>${s.cost} MP</span></div>
 ${touch ? `<div id="move" class="stick"><div></div></div><div id="aim" class="stick"><div>${img(s.e)}</div></div>` : ''}
 <button class="square" id="dash" data-act="dash" aria-label="Dash">${img(4)}</button>
 <div class="toast" hidden></div><div class="log" hidden></div><div class="boss" hidden></div><div id="diag"></div>`;
  } else if (m === 'pause') {
    html = modal(
      'Paused',
      `<p>${tips[game.level]}</p><p>${touch ? 'Left stick to move · Drag right stick and release, or tap terrain · Double arrows to dash' : 'WASD / arrows to move · Click to cast · Space to dash<br>1–4 slots · E to weave · Esc to pause'}</p>` +
        row(btn('play', 'Resume', null, 'primary'), btn('builder', 'Equation', 13)) +
        row(
          btn('reset', game.sandbox ? 'Reset lab' : 'Retry room'),
          game.sandbox ? btn('spawn', 'Summon') : btn('sandbox', 'Sandbox', 18),
        ) +
        row(btn('help', 'Help', 13), btn('settings', 'Settings', 17), btn('home', 'Title')),
    );
  } else if (m === 'help') {
    const tabs = guide.map(([name], i) => btn('page' + i, name, null, i === chapter ? 'primary' : ''));
    const entries = guide[chapter][1].map(([label, text, art]) => {
      const picture =
        typeof art === 'string'
          ? `<img alt="" src="${sprite(art, 0, 0, 'idle').toDataURL()}">`
          : art == null
            ? ''
            : img(art);
      return `<div class="entry">${picture}<b>${label}</b><p>${text}</p></div>`;
    });
    html = modal(
      'Field Guide',
      row(...tabs) +
        '<div class="entries">' +
        entries.join('') +
        '</div>' +
        btn('back', lastMenu === 'pause' ? 'Back to pause' : 'Back to title'),
      'guide',
    );
  } else if (m === 'settings') {
    html = modal(
      'Settings',
      row(
        '<label for="vol">Sound</label>',
        '<input type="range" id="vol" min="0" max="100" value="' + settings.volume + '">',
        btn('mute', settings.volume ? 'Mute' : 'Unmute'),
      ) +
        row(
          '<label for="dead">Stick dead zone</label>',
          '<input type="range" id="dead" min="0" max="45" value="' + settings.dead + '">',
        ) +
        row(
          btn('quality', ['Low', 'Standard', 'High'][settings.quality] + ' FX'),
          btn('reduce', 'Motion ' + (settings.reduce ? 'low' : 'full')),
        ) +
        row(
          btn('assist', 'Aim assist ' + (settings.assist ? 'on' : 'off')),
          btn('debug', 'Stats ' + (settings.debug ? 'on' : 'off')),
        ) +
        btn('back', 'Done', null, 'primary'),
    );
  } else if (m === 'builder') {
    const s = spell(edit);
    html = modal(
      'Equation  ·  Slot ' + (game.slot + 1),
      [elements, forms, mods]
        .map((list, i) =>
          row(
            ...list.map((v, j) =>
              available(game.level, i, j)
                ? btn('t' + i + j, v, [0, 5, 9][i] + j, edit[i] === j ? 'on' : '')
                : '<button disabled>Locked</button>',
            ),
          ),
        )
        .join('') +
        `<div class="preview">${s.name} · ${mods[s.m]} · ${s.cost} MP</div><p>${effects[s.e]}<br>${['Shot', 'Cone', 'Delayed burst', 'Around you'][s.f]} · ${s.range ? s.range.toFixed(1) + ' reach · ' : ''}${s.radius.toFixed(1)} ${s.f === 1 ? 'length' : 'radius'} · ${Math.round(s.power * 100)}% × ${s.pulses}</p>` +
        row(btn('play', 'Cancel'), btn('equip', 'Equip', 13, 'primary')),
      'book',
    );
  } else if (m === 'confirm')
    html = modal(
      'Start again?',
      `<p>Replace your saved checkpoint in ${areas[saved.level]}?</p>` +
        row(btn('home', 'Cancel'), btn('start', 'New game', null, 'primary')),
    );
  else if (m === 'dead')
    html = modal(
      'The equation fractured',
      '<p>' +
        tips[game.level] +
        '</p>' +
        row(btn('reset', 'Retry room', null, 'primary'), btn('home', 'Title')),
    );
  else if (m === 'harvest')
    html = modal(
      'The gardens awaken',
      '<p>Current flows through the roots again. The glasshouse opens to the rain.</p>' +
        row(btn('gardens', 'Play again', null, 'primary'), btn('home', 'Title')),
    );
  else if (m === 'won')
    html = modal(
      'Equilibrium restored',
      '<p>The rings fall still. For the first time in a century, the rain above the observatory is only rain.</p>' +
        row(btn('start', 'Play again', null, 'primary'), btn('sandbox', 'Sandbox'), btn('home', 'Title')),
    );
  ui.innerHTML = html + (warning ? '<div id="warning">' + warning + '</div>' : '');
  if (m === 'play') hud();
}
function hud() {
  const p = game.p,
    boss = $('.boss'),
    msg = $('.toast'),
    journal = $('.log');
  function write(node, t) {
    if (node.textContent !== t) node.textContent = t;
  }
  write($('#objective'), game.objectives());
  write($('#hp'), Math.max(0, p.hp | 0) + ' HP');
  write($('#mp'), (p.mana | 0) + ' MP');
  $('#life').style.width = Math.max(0, p.hp | 0) + '%';
  $('#blue').style.width = (p.mana | 0) + '%';
  $('#dash').style.opacity = p.dodge ? 0.45 : 1;
  msg.hidden = performance.now() > until;
  write(msg, notice);
  if ((game.sandbox || game.garden) && log) {
    journal.hidden = false;
    journal.style.whiteSpace = 'pre';
    write(journal, game.history.join('\n'));
  }
  if (game.level === 4 && game.foes.length) {
    boss.hidden = false;
    write(boss, 'Regulator ' + ['', 'I', 'II', 'III'][game.phase] + ' · ' + game.foes[0].hp + ' HP');
    boss.style.background = 'linear-gradient(90deg,#872942 ' + (100 * game.foes[0].hp) / 510 + '%,#10172a 0)';
  }
  if (settings.debug)
    write(
      $('#diag'),
      `${frameTime.toFixed(1)} ms · tick ${game.time} · ${game.grid.active || 0} cells\n${game.foes.length + game.crates.length + 1} bodies · ${particles.length} fx · ${game.shots.length} shots`,
    );
}
function resetScene() {
  particles.length = 0;
  camera.grid = null;
  until = 0;
  shake = 0;
  stop = 0;
  show('play');
  checkpoint();
  const hint = [
    touch ? 'Tap the basin to cast Water' : 'Click the basin to cast Water  ·  E to weave',
    'Runes found  ·  Orb + Focus',
    'Runes found  ·  Force + Spread',
    'Runes found  ·  Ward + Sustain',
    'The Regulator awakens',
    'All runes unlocked  ·  Open the book to weave',
    'Bridge the broken wire · all runes unlocked',
  ][game.level];
  toast(hint, 2800);
}
function start(l, slots) {
  game = new Game(l, slots);
  log = false;
  game.notify = (event) => {
    if (event === 'load') resetScene();
    else checkpoint();
  };
  resetScene();
}
function select(i) {
  game.slot = i;
  const old = aim;
  const buttons = $$('.slots button');
  buttons.forEach((b, n) => b.classList.toggle('on', n === i));
  const s = spell(game.slots[i]);
  $('.spellname').innerHTML = s.name + ' · <span>' + s.cost + ' MP</span>';
  if (touch) $('#aim img').src = icons[s.e];
  aim = old;
}
const $$ = (s) => [...document.querySelectorAll(s)];
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    const message = document.createElement('div');
    message.className = 'toast';
    message.textContent = 'Fullscreen unavailable';
    ui.append(message);
    setTimeout(() => message.remove(), 2000);
  }
}
function action(id) {
  unlock();
  sound('Select');
  if (id === 'fullscreen') return fullscreen();
  if (id === 'new') return saved ? show('confirm') : start(0);
  if (id === 'start') return start(0);
  if (id === 'continue')
    return start(
      saved.level,
      saved.slots.map((a) => a.slice()),
    );
  if (id === 'gardens') return start(6);
  if (id === 'sandbox') return start(5);
  if (id === 'reset') {
    game.load(game.level);
    return;
  }
  if (id === 'spawn') {
    for (const spawn of game.spawns)
      if (
        spawn[0] !== 'crate' &&
        game.foes.length < 12 &&
        distance(game.p, body(...spawn)) > 3 &&
        !game.foes.some((a) => distance(a, body(...spawn)) < 1)
      )
        game.foes.push(body(...spawn));
    return show('play');
  }
  if (id === 'log') {
    log = !log;
    $('.log').hidden = !log;
    return;
  }
  if (id === 'dash') {
    dash = true;
    return;
  }
  if (id.startsWith('slot')) return select(+id[4]);
  if (id === 'builder') {
    edit = game.slots[game.slot].slice();
    selected = 0;
  }
  if (/^t\d\d$/.test(id)) {
    selected = +id[1];
    edit[selected] = +id[2];
    return show('builder');
  }
  if (id === 'equip') {
    game.slots[game.slot] = edit;
    checkpoint();
    return show('play');
  }
  if (id === 'settings' || id === 'help') lastMenu = mode;
  if (id === 'help') chapter = 0;
  if (id.startsWith('page')) {
    chapter = Number(id.slice(4));
    show('help');
    return $('[data-act="' + id + '"]').focus();
  }
  if (id === 'back') return show(lastMenu);
  if (['mute', 'quality', 'assist', 'debug', 'reduce'].includes(id)) {
    if (id === 'mute') settings.volume = settings.volume ? 0 : 45;
    else if (id === 'quality') settings.quality = (settings.quality + 1) % 3;
    else settings[id] = !settings[id];
    save();
    return show('settings');
  }
  show(id);
}
ui.onclick = (e) => {
  const b = e.target.closest('button');
  if (b && !b.disabled) action(b.dataset.act);
};
ui.oninput = (e) => {
  settings[e.target.id === 'vol' ? 'volume' : 'dead'] = +e.target.value;
  save();
};
function cursor(e) {
  return {
    x: (camera.x + (e.clientX * screenCanvas.width) / innerWidth) / 24,
    y: (camera.y + (e.clientY * screenCanvas.height) / innerHeight) / 24,
  };
}
function auto() {
  let a = game.foes
    .filter((b) => game.grid.clear(game.p, b))
    .sort((a, b) => distance(game.p, a) - distance(game.p, b))[0];
  return settings.assist && a ? a : point(game.p, 7, game.p.face);
}
function steer(e) {
  const item = pointers.get(e.pointerId);
  if (!item) return;
  if (item.id === 'screen') {
    aim = cursor(e);
    return;
  }
  let x = (e.clientX - item.x) / item.r,
    y = (e.clientY - item.y) / item.r,
    len = Math.hypot(x, y);
  if (len < settings.dead / 100) x = y = 0;
  if (len > 1) {
    x /= len;
    y /= len;
  }
  item.dot.style.transform = `translate(${x * item.r}px,${y * item.r}px)`;
  if (item.id === 'move') {
    moveX = x;
    moveY = y;
  } else aim = x || y ? { x: game.p.x + x * 8, y: game.p.y + y * 8 } : null;
}
addEventListener('pointerdown', (e) => {
  unlock();
  if (mode !== 'play' || e.button !== 0) return;
  if (e.pointerType === 'touch' && e.target.closest('#dash')) {
    dash = true;
    return;
  }
  const a = e.target.closest('.stick');
  if (a) {
    const r = a.getBoundingClientRect();
    pointers.set(e.pointerId, {
      id: a.id,
      x: r.x + r.width / 2,
      y: r.y + r.height / 2,
      r: r.width * 0.36,
      dot: a.firstElementChild,
    });
  } else if (e.target === screenCanvas) {
    pointers.set(e.pointerId, { id: 'screen' });
    holding = e.pointerType === 'mouse';
  } else return;
  if (e.isTrusted) e.target.setPointerCapture(e.pointerId);
  steer(e);
});
addEventListener('pointermove', (e) => {
  if (mode !== 'play') return;
  if (pointers.has(e.pointerId)) steer(e);
  else if (e.pointerType === 'mouse') aim = cursor(e);
});
addEventListener('pointerup', (e) => {
  const item = pointers.get(e.pointerId);
  if (!item) return;
  if (item.dot) item.dot.style.transform = '';
  if (item.id === 'move') moveX = moveY = 0;
  else {
    if (mode === 'play' && (!holding || !game.p.cd)) game.cast(aim || auto());
    holding = false;
    if (e.pointerType !== 'mouse') aim = null;
  }
  pointers.delete(e.pointerId);
});
addEventListener('pointercancel', clearInput);
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('keydown', (e) => {
  unlock();
  if (e.repeat) return;
  const k = e.code;
  if (k === 'Escape') {
    if (mode === 'settings' || mode === 'help') show(lastMenu);
    else if (mode === 'play') show('pause');
    else if (['builder', 'pause'].includes(mode)) show('play');
    return;
  }
  if (mode === 'help' && ['ArrowLeft', 'ArrowRight'].includes(k)) {
    e.preventDefault();
    return action('page' + ((chapter + (k === 'ArrowLeft' ? -1 : 1) + guide.length) % guide.length));
  }
  if (mode === 'builder') {
    if (k === 'Enter' || k === 'KeyE') {
      e.preventDefault();
      action('equip');
    }
    if (k.startsWith('Arrow')) {
      e.preventDefault();
      if (['ArrowUp', 'ArrowDown'].includes(k)) selected = (selected + (k === 'ArrowUp' ? 2 : 1)) % 3;
      else {
        const n = [elements, forms, mods][selected].filter((a, i) =>
          available(game.level, selected, i),
        ).length;
        edit[selected] = (edit[selected] + (k === 'ArrowLeft' ? n - 1 : 1)) % n;
      }
      show('builder');
      $('[data-act="t' + selected + edit[selected] + '"]').focus();
    }
    return;
  }
  if (mode !== 'play') return;
  if (k === 'KeyE') return action('builder');
  if (k.startsWith('Arrow') || k === 'Space') e.preventDefault();
  if (k === 'Space') dash = true;
  if (/^Digit[1-4]$/.test(k)) select(+k[5] - 1);
  keys.add(k);
});
function suspend() {
  clearInput();
  if (mode === 'play') show('pause');
}
addEventListener('blur', suspend);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) suspend();
});
addEventListener('resize', () => {
  clearInput();
  if (innerHeight > innerWidth) suspend();
  resize();
});
function resize() {
  screenCanvas.height =
    mode === 'home' || mode === 'confirm' || (['settings', 'help'].includes(mode) && lastMenu === 'home')
      ? 288
      : 246;
  screenCanvas.width = Math.round((screenCanvas.height * innerWidth) / innerHeight);
  view.imageSmoothingEnabled = false;
}
const vista = landscape();
function title(t) {
  const w = screenCanvas.width,
    x = Math.round(w * 0.735 - 375);
  view.drawImage(vista, x, 0);
  if (x > 0) view.drawImage(vista, 0, 0, 1, 288, 0, 0, x, 288);
  if (x + 512 < w) view.drawImage(vista, 511, 0, 1, 288, x + 512, 0, w - 512 - x, 288);
  if (!settings.reduce) {
    shine(view, x + 375, 80, 46, '#18dfff', 0.16 + 0.09 * Math.cos(t / 550));
    for (let i = 0; i < 48; i++) {
      const y = 283 - ((i * 71 + t / 63) % 170);
      rect(
        view,
        x + 205 + ((i * 83) % 303) + Math.sin(t / 730 + i) * 3,
        y,
        1,
        1,
        i % 2 ? '#ffd785' : '#74faf8',
      );
    }
  }
}
function events() {
  const played = new Set();
  for (const b of game.events) {
    if (!played.has(b.label)) {
      sound(b.label, b.e);
      played.add(b.label);
    }
    if (b.label === 'Dry') toast('Mana recovering', 700);
    if (b.label === 'Memory') toast(notes[game.level], 4000);
    if (b.label === 'Breach') toast('Wall breached', 1100);
    if (b.label === 'Lightning') sound('Powered');
    if (b.label === 'Opened') toast('The eastern arch opens');
    if (b.label === 'Hit' && distance(game.p, b) < 0.02 && !settings.reduce) {
      shake = 3;
      stop = 2;
    }
    const count =
      b.label === 'Shatter'
        ? 20
        : b.label === 'Impact'
          ? 12
          : b.label === 'Cast'
            ? 3
            : b.label === 'Aim'
              ? 0
              : 5;
    for (let i = 0; i < (count * (settings.quality + 1)) / 2 && particles.length < 200; i++) {
      const n = i === 0 && b.n;
      particles.push({
        x: b.x * 24,
        y: b.y * 24 - (n ? 26 : 5),
        vx: n ? 0 : Math.random() * 3 - 1.5,
        vy: n ? -0.65 : -Math.random() * 2,
        life: n ? 33 : 10 + Math.random() * 14,
        color: colors[b.e],
        e: b.e,
        n,
      });
    }
  }
  game.events.length = 0;
}
let before = performance.now(),
  debt = 0,
  frameTime = 16;
function frame(now) {
  const dt = now - before;
  before = now;
  frameTime = 0.94 * frameTime + 0.06 * dt;
  const home =
    ['home', 'confirm'].includes(mode) || (['settings', 'help'].includes(mode) && lastMenu === 'home');
  if (screenCanvas.height !== (home ? 288 : 246)) resize();
  if (home) title(now);
  else if (mode === 'play') {
    debt = Math.min(100, debt + dt);
    const down = (a, b) => +(keys.has(a) || keys.has(b));
    while (debt >= 1000 / 60) {
      debt -= 1000 / 60;
      if (stop) {
        stop--;
        continue;
      }
      if (holding && aim) game.cast(aim);
      game.step({
        x: moveX + down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft'),
        y: moveY + down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp'),
        dash,
      });
      dash = false;
      events();
      for (let i = particles.length - 1; i >= 0; i--) {
        const b = particles[i];
        b.x += b.vx;
        b.y += b.vy;
        if (!b.n) b.vy += 0.09;
        if (--b.life <= 0) particles.splice(i, 1);
      }
      if (game.state !== 'playing') {
        show(game.state);
        break;
      }
    }
    const g = game.grid;
    for (const [k, size, max] of [
      ['x', screenCanvas.width, g.w * 24],
      ['y', screenCanvas.height, g.h * 24],
    ]) {
      const target = max < size ? (max - size) / 2 : clamp(game.p[k] * 24 - size / 2, 0, max - size);
      camera[k] =
        (camera.grid !== g ? target : camera[k] + (target - camera[k]) * 0.23) +
        (Math.random() - 0.5) * shake;
    }
    shake *= 0.75;
    render(view, game, camera, aim, particles, settings.quality);
    if (mode === 'play') hud();
  } else debt = 0;
  requestAnimationFrame(frame);
}
show('home');
resize();
requestAnimationFrame(frame);
