import {
  clamp,
  distance,
  towards,
  point,
  blocked,
  wet,
  spell,
  starters,
  elements,
  forms,
  mods,
} from './fields.mjs';
import { room, areas, notes, tips } from './rooms.mjs';
export const stats = {
  // life, mass, radius, stride, reach, tell, cooldown, damage, electrical multiplier
  hero: [100, 1, 0.31, 4.4],
  crate: [55, 1.6, 0.44, 0],
  crawler: [48, 0.9, 0.33, 1.7, 3, 39, 65, 11, 1.3],
  wisp: [46, 0.6, 0.3, 1.45, 7, 48, 85, 12, 0.8],
  warden: [100, 2.5, 0.45, 1.3, 4.8, 61, 86, 18, 1.3],
  stalker: [65, 0.85, 0.29, 2.2, 3.6, 30, 56, 13, 0.8],
  regulator: [510, 5, 0.67, 1.12, 8, 58, 76, 15, 0.78],
};
export function body(
  type,
  x,
  y,
  material = type === 'crate' ? 'wood' : type === 'warden' ? 'iron' : 'flesh',
) {
  const [max, mass, r, speed, reach, tell, rest, damage, resist = 1] = stats[type];
  return {
    type,
    material,
    x,
    y,
    max,
    hp: max,
    mass: type === 'crate' && material === 'iron' ? 2.3 : mass,
    r,
    speed,
    reach,
    tell,
    rest,
    damage,
    resist,
    vx: 0,
    vy: 0,
    face: 0,
    walk: 0,
    cd: 0,
    immune: 0,
    flash: 0,
    stun: 0,
    damp: 0,
    chill: 0,
    open: 0,
    wind: 0,
    lunge: 0,
    dash: 0,
  };
}
export function available(level, term, id) {
  return (
    level >= 5 ||
    id <
      [
        [4, 4, 5, 5, 5],
        [2, 3, 3, 4, 4],
        [1, 2, 3, 4, 4],
      ][term][level]
  );
}
export class Game {
  constructor(level = 0, slots = starters(), notify = () => {}) {
    this.notify = notify;
    this.slots = slots;
    this.slot = 0;
    this.load(level);
  }
  load(level) {
    this.level = level;
    this.sandbox = level === 5;
    this.garden = level === 6;
    this.time = 0;
    this.state = 'playing';
    this.events = [];
    this.history = [];
    const { grid, spawns, exit } = room(level, (...args) => this.signal(...args));
    this.grid = grid;
    this.exit = exit;
    this.p = body('hero', 4.5, 9.5);
    this.p.mana = 100;
    this.p.dodge = 0;
    this.shots = [];
    this.zones = [];
    this.foes = [];
    this.crates = [];
    this.spawns = spawns;
    this.phase = 1;
    this.breached = 0;
    this.insight = false;
    for (const s of spawns) (s[0] === 'crate' ? this.crates : this.foes).push(body(...s));
    this.receivers = grid.cells.filter((c) => c.receiver);
    this.rod = grid.cells.find((c) => c.rod);
    this.sluice = grid.cells.find((c) => c.sluice);
    this.contacts = [];
    this.pool = grid.cells.find((c) => c.basin);
    this.plate = grid.cells.find((c) => c.plate);
    this.signal('Checkpoint', this.p, 4);
    this.notify('load', level);
  }
  signal(label, a, e = 4, n = 0) {
    if (this.events.length < 160) this.events.push({ label, x: a.x, y: a.y, e, n });
    if (label === 'Powered' && this.level === 4) this.breached = 360;
    if (!['Hit', 'Cast', 'Step', 'Aim', 'Dry', 'Dodge'].includes(label) && label !== this.history[0]) {
      this.history.unshift(label);
      this.history.length = Math.min(6, this.history.length);
    }
  }
  free(a, x, y, ignoreCrates = false) {
    const r = a.r;
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++) {
        const c = this.grid.at(i, j);
        if (
          (c.solid || (blocked(c) && a.material !== 'wood' && !['wisp', 'regulator'].includes(a.type))) &&
          Math.hypot(clamp(x, i, i + 1) - x, clamp(y, j, j + 1) - y) < r
        )
          return false;
      }
    return (
      ignoreCrates || !this.crates.some((b) => b !== a && b.hp > 0 && Math.hypot(x - b.x, y - b.y) < r + b.r)
    );
  }
  move(a, dx, dy) {
    const steps = Math.ceil(Math.hypot(dx, dy) / 0.12);
    let hit = false;
    for (let i = 0; i < steps; i++) {
      // Exchange normal momentum before a crate can enter a body.
      if (a.type === 'crate') {
        const next = { x: a.x + dx / steps, y: a.y + dy / steps };
        for (const b of [this.p, ...this.foes, ...this.crates]) {
          if (
            a === b ||
            b.hp <= 0 ||
            b.dash ||
            distance(next, b) >= a.r + b.r ||
            distance(next, b) >= distance(a, b)
          )
            continue;
          const t = towards(a, b),
            nx = Math.cos(t),
            ny = Math.sin(t);
          const approach = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          if (approach > 0) {
            const impulse = (1.15 * approach) / (1 / a.mass + 1 / b.mass);
            a.vx -= (nx * impulse) / a.mass;
            a.vy -= (ny * impulse) / a.mass;
            b.vx += (nx * impulse) / b.mass;
            b.vy += (ny * impulse) / b.mass;
            if (approach > 5) {
              this.signal('Collision', b, 4);
              if (b.type !== 'crate') this.hurt(b, Math.min(34, impulse * 1.6), t, 0, 4);
            }
          }
          return true;
        }
      }
      // Only actual motion into the face of masonry can fracture it.
      if (a.type === 'crate' || a.lunge || a.open) {
        const speed = a.lunge ? 12.9 : Math.hypot(a.vx, a.vy);
        if (speed > 4) {
          const dir = Math.atan2(dy, dx),
            n = point(a, a.r + Math.hypot(dx, dy) / steps, dir);
          this.grid.strike(this.grid.at(n.x, n.y), speed * a.mass * 1.65);
        }
      }
      if (this.free(a, a.x + dx / steps, a.y)) a.x += dx / steps;
      else {
        hit = true;
        a.vx = 0;
      }
      if (this.free(a, a.x, a.y + dy / steps)) a.y += dy / steps;
      else {
        hit = true;
        a.vy = 0;
      }
    }
    if (hit && a.lunge) a.lunge = 0;
    return hit;
  }
  recover(a) {
    if (this.free(a, a.x, a.y, true)) return;
    let nearest,
      dist = Infinity;
    for (const c of this.grid.cells)
      if (!blocked(c) && distance(a, c) < dist && this.free(a, c.x, c.y)) {
        nearest = c;
        dist = distance(a, c);
      }
    if (nearest) {
      a.x = nearest.x;
      a.y = nearest.y;
      a.vx = a.vy = 0;
      this.signal('Rescued', a, 0);
    }
  }
  hurt(a, damage, t = 0, k = 0, e = 3) {
    if (a.hp <= 0 || a.immune || a.dash) return;
    if (a.type === 'regulator' && !this.breached) damage *= 0.55;
    if (a.type === 'warden' && !a.open) damage *= 0.55;
    const amount = Math.max(1, Math.round(damage));
    a.hp -= amount;
    a.flash = 9;
    a.immune = a === this.p ? 48 : 5;
    a.vx += (Math.cos(t) * k) / a.mass;
    a.vy += (Math.sin(t) * k) / a.mass;
    this.signal('Hit', a, e, amount);
    if (a.hp <= 0) {
      this.signal('Shatter', a, e);
      if (a === this.p) this.state = 'dead';
    }
  }
  affect(a, e, p, t) {
    if (a.type === 'crate' && e !== 4) {
      if (e === 0) {
        a.damp = 240;
        a.burn = 0;
      }
      if (e === 1) a.burn = 0;
      if (e === 3 && a.material === 'wood') {
        if (!a.damp) a.burn = 150;
        this.hurt(a, (a.damp ? 7 : 23) * p, t, 0, e);
      }
      return;
    }
    if ((a.immune || a.dash) && a === this.p) return;
    if (e === 0) a.damp = 240;
    if (e === 1) {
      a.chill = Math.min(360, a.chill + Math.round(110 * p * (a.damp ? 2 : 1)));
      if (a.chill >= 175 && a.type !== 'regulator') a.stun = 53;
    }
    if (e === 2 && a.damp && a.type !== 'regulator') a.stun = Math.round(36 * a.resist);
    if (e === 4) {
      a.open = 155;
      if (a.type === 'warden') {
        a.wind = a.lunge = 0;
        a.cd = 50;
      }
    }
    if (a.stun) {
      a.wind = a.lunge = 0;
      a.cd = 30;
    }
    let damage =
      [
        a.type === 'wisp' ? 39 : 8,
        14,
        17 * a.resist * (a.damp ? 1.8 : 1),
        a.type === 'wisp' ? 5 : a.damp ? 10 : 23,
        12,
      ][e] * p;
    if (a.type === 'crate' && e === 4) damage = 0;
    if (damage) this.hurt(a, damage, t, 0, e);
    if (e === 4) {
      a.vx += (Math.cos(t) * 29 * p) / a.mass;
      a.vy += (Math.sin(t) * 29 * p) / a.mass;
    }
  }
  cast(target) {
    const a = this.p,
      s = spell(this.slots[this.slot]);
    if (this.state !== 'playing' || a.cd || a.dash || a.stun) return false;
    if (a.mana < s.cost) {
      this.signal('Dry', a);
      return false;
    }
    a.mana -= s.cost;
    a.cd = s.cooldown;
    a.face = towards(a, target);
    a.cast = 15;
    const loc = point(a, Math.min(distance(a, target), s.range), a.face);
    this.signal('Cast', a, s.e);
    if (s.f === 1 || s.f === 3) this.zone(a, s, a.face);
    else if (this.shots.length < 80)
      this.shots.push({
        x: a.x,
        y: a.y,
        t: a.face,
        s,
        left: distance(a, loc),
        speed: s.f === 2 ? 6 : 16,
        age: 0,
      });
    return true;
  }
  zone(o, s, t) {
    const z = { x: o.x, y: o.y, s, t, life: 1 + (s.pulses - 1) * 22, age: 0 };
    if (this.zones.length < 40) this.zones.push(z);
    this.burst(z);
  }
  burst(z) {
    const { s, t } = z,
      { radius: r, e, power } = s;
    const hits = (a, pad = 0) =>
      distance(z, a) <= r + pad &&
      (s.f !== 1 || Math.cos(towards(z, a) - t) >= Math.cos(s.angle) || distance(z, a) < 0.5) &&
      this.grid.clear(z, a, true);
    const cells = this.grid.cells.filter((c) => hits(c, 0.08));
    if (e === 4) cells.sort((a, b) => distance(z, b) - distance(z, a));
    for (const c of cells) {
      if (e === 4) this.grid.push(c, s.f === 3 ? towards(z, c) : t, power);
      else this.grid.apply(c, e, power);
    }
    for (const a of [...this.foes, ...this.crates])
      if (hits(a, a.r)) this.affect(a, e, power, s.f === 3 ? towards(z, a) : t);
    this.signal('Impact', z, e);
  }
  project(b) {
    const { s, t } = b;
    b.age++;
    if (b.fuse) {
      if (--b.fuse === 0) {
        this.zone(b, s, t);
        return false;
      }
      return true;
    }
    const steps = 4;
    for (let i = 0; i < steps; i++) {
      const d = Math.min(b.left, b.speed / 60 / steps),
        n = point(b, d, t);
      const c = this.grid.at(n.x, n.y);
      const target = (b.enemy ? [this.p] : this.foes)
        .concat(this.crates)
        .find((a) => a.hp > 0 && distance(n, a) < a.r + 0.13);
      if (!c.solid) {
        b.x = n.x;
        b.y = n.y;
      }
      b.left -= d;
      if (c.solid || target || b.left < 0.001) {
        if (b.enemy) {
          if (target) this.hurt(target, b.damage, t, 4, s.e);
          this.grid.apply(c, s.e, 0.95);
          this.signal('Impact', b, s.e);
        } else if (s.f === 2) {
          b.fuse = 38;
          return true;
        } else this.zone(b, s, t);
        return false;
      }
    }
    return true;
  }
  // Short breadth-first search around solid cells and cover. Replan at 5 Hz.
  route(a) {
    const g = this.grid,
      start = g.at(a.x, a.y),
      goal = g.at(this.p.x, this.p.y);
    const q = [start],
      first = new Map([[start, start]]);
    let best = start;
    for (let i = 0; i < q.length && i < 360; i++) {
      const c = q[i];
      if (distance(c, goal) < distance(best, goal)) best = c;
      if (c === goal) break;
      for (const n of g.edges[c.i])
        if (!first.has(n) && !n.fire && this.free(a, n.x, n.y)) {
          first.set(n, c === start ? n : first.get(c));
          q.push(n);
        }
    }
    return first.get(best);
  }
  think(a) {
    const p = this.p,
      d = distance(a, p),
      t = towards(a, p),
      boss = a.type === 'regulator',
      ranged = boss || a.type === 'wisp';
    if (a.stun) return;
    if (a.lunge) {
      a.lunge--;
      this.move(a, Math.cos(a.face) * 0.215, Math.sin(a.face) * 0.215);
      if (distance(a, p) < a.r + p.r + 0.2) {
        this.hurt(p, a.damage, a.face, 8);
        a.lunge = 0;
      }
      return;
    }
    if (a.wind) {
      if (--a.wind) return;
      a.release = 13;
      a.cd = boss ? a.rest - this.phase * 10 : a.rest;
      if (ranged) {
        const count = boss ? [0, 5, 9, 13][this.phase] : 1;
        for (let i = 0; i < count && this.shots.length < 80; i++) {
          const angle = a.face + (i - (count - 1) / 2) * (boss && this.phase === 3 ? 0.48 : 0.24);
          this.shots.push({
            x: a.x,
            y: a.y,
            s: { e: boss && this.phase > 1 && i % 2 ? 2 : 3 },
            t: angle,
            left: 10,
            age: 0,
            speed: boss ? 5 : 4,
            enemy: true,
            damage: a.damage,
          });
        }
      } else a.lunge = Math.ceil(a.reach / 0.215);
      return;
    }
    if (d > 8 && !a.alert && !boss) return;
    a.alert = true;
    a.face = t;
    const clear =
      this.grid.clear(a, p) && !this.crates.some((c) => distance(a, c) + distance(c, p) < d + 0.07);
    if (!a.cd && d <= a.reach && Math.abs(p.y - a.y) < 4.15 && Math.abs(p.x - a.x) < 7.6 && clear) {
      a.wind = a.tell;
      this.signal('Aim', a, 3);
      return;
    }
    if (clear && d < (ranged ? 3.9 : 1.05)) return;
    if (!a.next || this.time % 12 === 0 || distance(a, a.next) < 0.12) a.next = this.route(a);
    let dir = clear ? t : towards(a, a.next);
    if (a.type === 'stalker' && clear && d > 3.8) dir += 0.48 * Math.sin(this.time / 35);
    const v = (a.speed * (a.chill ? 0.44 : 1)) / 60;
    for (const off of [0, 0.8, -0.8, 1.4, -1.4]) {
      const n = point(a, v, dir + off),
        c = this.grid.at(n.x, n.y);
      if (
        !c.fire &&
        this.free(a, n.x, n.y) &&
        !this.foes.some((b) => a !== b && distance(n, b) < a.r + b.r && distance(n, b) < distance(a, b))
      ) {
        a.x = n.x;
        a.y = n.y;
        a.walk += 0.15;
        break;
      }
    }
    if (a.type === 'crawler' && this.time % 20 === 0) this.grid.add(this.grid.at(a.x, a.y), 0.32);
  }
  // Rebuild conductive footprints from moving bodies every field tick.
  physics() {
    const g = this.grid,
      bodies = [this.p, ...this.foes, ...this.crates];
    for (const c of this.contacts) c.contact = null;
    this.contacts.length = 0;
    for (const a of bodies) {
      const c = g.at(a.x, a.y);
      if (a.material === 'iron' || (a.damp && a.type !== 'crate')) {
        c.contact = a.material;
        this.contacts.push(c);
      }
      if (a.material === 'wood') {
        if (wet(c) || a.damp) a.burn = 0;
        else if (c.fire) a.burn = 150;
        if (a.burn) {
          a.burn -= 6;
          this.hurt(a, 3);
          if (c.fuel) g.apply(c, 3, 0.8);
        }
      }
    }
    if (this.sluice) {
      this.plate.power = bodies.some((a) => distance(a, this.plate) < 0.6);
      this.sluice.source = this.plate.power;
    }
    if (this.rod && this.time % 360 === 0) {
      g.apply(this.rod, 2, 1.5);
      this.signal('Lightning', this.rod, 2);
    }
    g.step();
    for (const a of this.crates) {
      if (a.material !== 'iron') continue;
      const c = g.at(a.x, a.y);
      if (c.charge > 1) a.magnet = 90;
      else if (a.magnet) a.magnet -= 6;
      if (!a.magnet) continue;
      for (const b of [...this.crates, ...this.foes]) {
        if (
          a === b ||
          b.material !== 'iron' ||
          distance(a, b) > 4 ||
          distance(a, b) < a.r + b.r + 0.1 ||
          !g.clear(a, b)
        )
          continue;
        const t = towards(b, a),
          force = 5 / b.mass;
        b.vx += Math.cos(t) * force;
        b.vy += Math.sin(t) * force;
      }
    }
  }
  hazard(a) {
    const c = this.grid.at(a.x, a.y);
    if (wet(c)) a.damp = 180;
    if (c.fire || (c.vent && c.temp > 35) || c.steam > 0.56) {
      if (a.type !== 'wisp' && !(a.type === 'crate' && a.material === 'iron')) this.hurt(a, 9, 0, 0, 3);
    }
    if (c.charge > 1.2 && !a.immune && a.type !== 'crate') this.affect(a, 2, 0.48, 0);
  }
  guidance() {
    const closest = (list) => list.slice().sort((a, b) => distance(this.p, a) - distance(this.p, b))[0];
    if (this.sandbox) return;
    if (this.garden && !this.receivers[0].power)
      return wet(this.sluice) || this.sluice.contact ? this.rod : this.plate;
    if (this.pool && !this.pool.filled) return this.pool;
    if (this.level < 2 && !this.receivers[0].power) return this.receivers[0];
    if (this.plate && !this.plate.hold && !this.plate.power) return this.plate;
    if (this.level === 2) {
      const vent = closest(this.grid.cells.filter((c) => c.vent));
      if (vent) return vent;
    }
    return closest(this.foes) || this.exit;
  }
  objectives() {
    if (this.sandbox) return 'Experiment freely';
    if (this.garden && !this.receivers[0].power)
      return wet(this.sluice) || this.sluice.contact
        ? 'Spark the rod or wait for lightning'
        : 'Flood the gap · stand on the plate';
    if (this.level === 0 && !this.pool.filled) return 'Fill the basin with Water';
    if (this.level === 0 && this.p.x < 12 && !this.receivers[0].power) return 'Freeze the channel with Cold';
    if (this.level < 2 && !this.receivers[0].power)
      return this.level ? 'Spark the canal to power the relay' : 'Cast Spark at the brass relay';
    if (this.level === 2 && this.grid.cells.some((c) => c.vent && !c.cooled))
      return 'Cool all four vents  ·  ' + this.grid.cells.filter((c) => c.cooled).length + '/4';
    if (this.plate && !this.plate.hold && !this.plate.power) return 'Put weight on the gold plate';
    if (this.foes.length)
      return this.level === 4
        ? this.breached
          ? 'Shield down  ·  Strike now'
          : 'Spark a relay to weaken the shield'
        : 'Defeat the guardians  ·  ' + this.foes.length + ' left';
    return 'Enter the eastern arch  →';
  }
  step(input = {}) {
    if (this.state !== 'playing') return;
    this.time++;
    const p = this.p,
      g = this.grid;
    if (this.time % 6 === 0) this.physics();
    if (this.time % 30 === 0 && this.level === 4 && this.phase > 1) {
      const pos = 8 + ((this.time / 30) % 15);
      for (const y of [5, 13]) {
        const c = g.at(pos, y);
        if (this.phase === 2) g.apply(c, 3, 0.88);
        else g.apply(c, 2, 0.6);
      }
    }
    if (this.breached && !--this.breached) this.receivers.forEach((c) => (c.power = false));
    for (const a of [p, ...this.foes, ...this.crates]) {
      for (const k of ['cd', 'damp', 'immune', 'flash', 'chill', 'stun', 'open', 'cast', 'dodge', 'release'])
        if (a[k] > 0) a[k]--;
      this.recover(a);
      const c = g.at(a.x, a.y);
      if (this.time % 6 === 0) this.hazard(a);
      if (a.hp <= 0) continue;
      const hit = this.move(a, a.vx / 60, a.vy / 60);
      if (hit && a !== p && a.type !== 'crate' && a.open) this.hurt(a, 10, 0, 0, 4);
      const drag = c.ice ? 0.96 : c.deep && a.material === 'wood' ? 0.93 : 0.88;
      a.vx *= drag;
      a.vy *= drag;
      if (a !== p && a.type !== 'crate') this.think(a);
    }
    const v = Math.min(1, Math.hypot(input.x || 0, input.y || 0)),
      t = Math.atan2(input.y || 0, input.x || 0);
    if (input.dash && !p.dodge && !p.stun) {
      p.dodge = 64;
      p.dash = 11;
      p.dir = v ? t : p.face;
      this.signal('Dodge', p);
    }
    if (!p.cast && v) p.face = t;
    if (p.dash) {
      this.move(p, 0.255 * Math.cos(p.dir), 0.255 * Math.sin(p.dir));
      p.dash--;
    } else if (v && !p.stun) {
      const c = g.at(p.x, p.y),
        speed = ((v * p.speed) / 60) * (wet(c) ? 0.78 : 1);
      this.move(p, speed * Math.cos(t), speed * Math.sin(t));
      p.walk += 0.23;
      if (c.ice) {
        p.vx += 0.12 * Math.cos(t);
        p.vy += 0.12 * Math.sin(t);
      }
    }
    p.moving = !!v;
    if (!p.cd) p.mana = Math.min(100, p.mana + (this.sandbox ? 0.86 : 0.32));
    this.shots = this.shots.filter((b) => this.project(b));
    this.zones = this.zones.filter((z) => {
      if (++z.age < z.life && z.age % 22 === 0) this.burst(z);
      return z.age < z.life + 15;
    });
    this.foes = this.foes.filter((a) => a.hp > 0);
    this.crates = this.crates.filter((a) => a.hp > 0);
    if (this.state === 'dead') return;
    const floor = g.at(p.x, p.y);
    if (floor.heal) {
      p.hp = Math.min(100, p.hp + 0.3);
      p.mana = 100;
    }
    if (floor.rune && !this.insight) {
      this.insight = true;
      p.hp = 100;
      this.signal('Memory', p);
    }
    if (this.pool && wet(this.pool)) this.pool.filled = true;
    if (
      this.plate &&
      !this.plate.hold &&
      !this.plate.power &&
      [p, ...this.crates, ...this.foes].some((a) => distance(a, this.plate) < 0.6)
    ) {
      this.plate.power = true;
      this.signal('Latched', this.plate);
    }
    if (this.level === 2)
      for (const c of g.cells)
        if (c.vent && (c.temp <= -15 || (wet(c) && c.temp < 30)) && !c.cooled) {
          c.cooled = true;
          c.vent = false;
          this.signal('Cooled', c, 1);
        }
    if (this.sandbox) return;
    if (this.level === 4) {
      const boss = this.foes[0];
      if (!boss) {
        this.state = 'won';
        this.notify('won');
        return;
      }
      const phase = boss.hp < 160 ? 3 : boss.hp < 335 ? 2 : 1;
      if (this.phase !== phase) {
        this.phase = phase;
        this.signal('Phase ' + phase, boss, 2);
        for (const c of g.cells)
          if (c.metal && !c.receiver && c.i % 3 === 0) g.apply(c, phase === 2 ? 3 : 2, 1);
      }
    }
    if (
      !this.foes.length &&
      (!this.pool || this.pool.filled) &&
      (this.level >= 2 || this.receivers[0].power) &&
      (!this.plate || this.plate.hold || this.plate.power) &&
      (!this.garden || this.receivers[0].power) &&
      !g.cells.some((c) => c.vent && !c.cooled)
    ) {
      if (this.exit.solid) this.signal('Opened', this.exit);
      this.exit.solid = false;
      if (distance(this.exit, p) < 1) {
        if (this.garden) this.state = 'harvest';
        else this.load(this.level + 1);
      }
    }
  }
}
