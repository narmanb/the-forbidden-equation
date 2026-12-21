export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const towards = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
export const point = (a, r, t) => ({ x: a.x + r * Math.cos(t), y: a.y + r * Math.sin(t) });
export const elements = ['Water', 'Cold', 'Spark', 'Heat', 'Force'];
export const forms = ['Bolt', 'Fan', 'Orb', 'Ward'];
export const mods = ['Standard', 'Focus', 'Spread', 'Sustain'];
export const colors = ['#43caff', '#a5fffa', '#d5a0ff', '#ff8645', '#ffdb74'];
export const effects = [
  'Flood · dampen · douse',
  'Freeze water · slow',
  'Conduct · stun wet targets',
  'Ignite · melt · vaporize',
  'Push bodies · shift water',
];
export const starters = () => [
  [0, 0, 0],
  [1, 0, 0],
  [2, 0, 0],
  [3, 0, 0],
];
// Radius for a fan is its length. Power is the dose at each affected cell.
export function spell([e, f, m]) {
  const pulses = m === 3 ? 3 : 1,
    focus = m === 1,
    spread = m === 2;
  const radius = [1.24, 4.3, 2, 1.95][f] * (focus ? 0.76 : spread ? 1.48 : 1);
  const power = (focus ? 1.65 : spread ? 0.62 : 1) * (pulses > 1 ? 0.76 : 1);
  return {
    e,
    f,
    m,
    radius,
    power,
    pulses,
    range: [8, radius, 6, 0][f] + (focus && !(f % 2) ? 2 : 0),
    angle: focus ? 0.33 : spread ? 0.89 : 0.62,
    cost: ([9, 14, 17, 15][f] + [0, 4, 6, 0][m]) * pulses,
    cooldown: [22, 27, 38, 32][f],
    name: elements[e] + ' ' + forms[f],
  };
}
const block = { solid: true, kind: 'wall', water: 0, ice: 0, temp: 0, charge: 0, steam: 0 };
export const wet = (c) => c.water >= 0.18 && !c.ice;
export const conducts = (c) => !c.solid && (c.metal || c.contact || wet(c));
export const blocked = (c) => c.solid || (c.deep && !c.ice);
export class Field {
  constructor(w, h, emit = () => {}) {
    this.w = w;
    this.h = h;
    this.emit = emit;
    this.tick = 0;
    this.added = 0;
    this.evaporated = 0;
    this.cells = Array.from({ length: w * h }, (_, i) => ({
      i,
      x: (i % w) + 0.5,
      y: Math.floor(i / w) + 0.5,
      kind: 'stone',
      solid: false,
      water: 0,
      ice: 0,
      temp: 0,
      fuel: 0,
      fire: 0,
      charge: 0,
      steam: 0,
      level: 0,
    }));
    this.edges = this.cells.map((c) =>
      [this.at(c.x + 1, c.y), this.at(c.x - 1, c.y), this.at(c.x, c.y + 1), this.at(c.x, c.y - 1)].filter(
        (n) => n !== block,
      ),
    );
    this.pending = [];
    this.flow = new Float64Array(w * h);
    this.vapor = new Float64Array(w * h);
  }
  at(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h
      ? this.cells[Math.floor(x) + this.w * Math.floor(y)]
      : block;
  }
  // Skip the final tile only when aiming directly at a destructible surface.
  clear(a, b, end = false) {
    const n = Math.ceil(distance(a, b) * 8);
    for (let i = 1; i <= n; i++) {
      const c = this.at(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n);
      if (c.solid && !(end && c === this.at(b.x, b.y))) return false;
    }
    return true;
  }
  add(c, q) {
    if (c.solid || c.i == null) return;
    const amount = Math.max(0, Math.min(q, 5 - c.water - c.ice));
    c.water += amount;
    this.added += amount;
  }
  apply(c, e, p) {
    if (c.i == null || (c.solid && !c.fuel)) return;
    if (e === 0) {
      this.add(c, 1.45 * p);
      c.temp -= Math.min(Math.max(c.temp, 0), 100 * p);
      if (c.fire) {
        c.fire = 0;
        this.emit('Doused', c, 0);
      }
    }
    if (e === 1 || e === 3) c.temp = clamp(c.temp + (e === 1 ? -66 : 84) * p, -120, 160);
    if (e === 2 && !c.buried && conducts(c) && this.pending.length < 320)
      this.pending.push({ c, q: Math.min(18, 12 * p), seen: new Set() });
    this.phase(c);
  }
  phase(c) {
    if (c.temp <= -24 && c.water > 0.06) {
      if (!c.ice) this.emit('Frozen', c, 1);
      c.ice += c.water;
      c.water = 0;
    }
    if (c.ice && c.temp >= 4) {
      c.water += c.ice;
      c.ice = 0;
      c.temp = Math.max(0, c.temp - 22);
      this.emit('Melt', c, 0);
    }
    if (c.temp >= 54 && c.water > 0.01) {
      const q = Math.min(c.water, (c.temp - 34) / 44);
      c.water -= q;
      c.temp -= q * 44;
      this.evaporated += q;
      c.steam = Math.min(5, c.steam + q * 2);
      this.emit('Steam', c, 0);
    }
    if (c.fire && (wet(c) || c.temp < 5)) {
      c.fire = 0;
      this.emit('Doused', c, 0);
    }
    if (!c.fire && c.fuel > 0 && c.temp > 44 && !wet(c)) {
      c.fire = 1;
      this.emit('Ignition', c, 3);
    }
  }
  push(c, t, p) {
    const d = (Math.round(t / (Math.PI / 2)) * Math.PI) / 2;
    const n = this.at(c.x + Math.cos(d), c.y + Math.sin(d));
    if (n.solid || n.ice || c.solid || c.ice) return;
    const q = Math.min(0.75 * p, c.water, Math.max(0, 5 - n.water));
    c.water -= q;
    n.water += q;
  }
  // Integrity is shared by high-speed collisions and confined steam.
  strike(c, energy) {
    if (!c.integrity || energy < 6) return;
    c.integrity = Math.max(0, c.integrity - energy);
    if (!c.integrity) {
      c.solid = false;
      this.emit('Breach', c, 4);
    } else this.emit('Cracked', c, 4);
  }
  step() {
    this.tick++;
    const { flow, vapor, cells, edges } = this;
    flow.fill(0);
    vapor.fill(0);
    for (const c of cells) {
      if (c.source) this.add(c, Math.min(0.35, 1.8 - c.water - c.ice));
      if (c.vent && this.tick % 45 === 0) this.apply(c, 3, 1);
      if (c.ice && !c.metal && !c.contact) c.charge = 0;
      if (c.charge > 0) c.charge = Math.max(0, c.charge - 1.6);
      if (!c.water && !c.steam && !c.fire) continue;
      for (const n of edges[c.i]) {
        if (c.fire && n.fuel) n.temp = Math.min(120, n.temp + 7);
        if (n.solid || c.solid) continue;
        if (c.water && !n.ice && !c.ice) {
          const dh = c.water + c.level - n.water - n.level;
          const q = Math.max(0, Math.min(c.water * 0.21, (dh - 0.08) * 0.18, (5 - n.water) * 0.21));
          flow[c.i] -= q;
          flow[n.i] += q;
        }
        if (c.steam) {
          const q = c.steam * 0.065;
          vapor[c.i] -= q;
          vapor[n.i] += q;
        }
      }
    }
    this.active = 0;
    for (const c of cells) {
      c.water = clamp(c.water + flow[c.i], 0, 5);
      c.steam = Math.max(0, (c.steam + vapor[c.i]) * 0.94 - 0.006);
      if (c.temp || c.fire || c.steam || c.water > 0.015 || c.charge || c.ice) this.active++;
      if (c.fire) {
        c.temp = 95;
        if (--c.fuel <= 0) {
          c.fire = 0;
          c.spent = true;
          c.solid = false;
          this.emit('Ash', c, 3);
        }
      }
      if (c.temp || c.ice) {
        c.temp += clamp((c.ice ? 5 : 0) - c.temp, -2, c.ice ? 0.55 : 1.4);
        this.phase(c);
      }
    }
    // Vapour vents freely unless at least three sides are closed.
    for (const c of cells) {
      if (c.steam < 0.4) continue;
      const sides = edges[c.i].filter((n) => n.solid || n.ice);
      if (sides.length < 3) continue;
      const weak = sides.find((n) => n.integrity);
      if (weak) {
        this.strike(weak, c.steam * 18);
        c.steam *= 0.35;
      }
    }
    // One edge per tick. Each pulse has a finite frontier and a shared visit budget.
    const next = [];
    for (const { c, q, seen } of this.pending.slice(0, 320)) {
      if (q < 1 || !conducts(c) || seen.has(c) || seen.size >= 96) continue;
      seen.add(c);
      if (c.contact && !c.metal && !wet(c) && !c.charge)
        this.emit(c.contact === 'iron' ? 'Iron bridge' : 'Living bridge', c, 2);
      c.charge = Math.max(c.charge, q);
      if (c.receiver && q >= 2 && !c.power) {
        c.power = true;
        this.emit('Powered', c, 2);
      }
      for (const n of edges[c.i])
        if ((!n.buried || c.x < n.x) && conducts(n) && !seen.has(n) && next.length < 320)
          next.push({ c: n, q: q - 1, seen });
    }
    this.pending = next;
  }
}
