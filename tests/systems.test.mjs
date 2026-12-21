import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Field, blocked, conducts, spell, distance } from '../src/fields.mjs';
import { Game, body, available } from '../src/game.mjs';
import { route } from './route.mjs';
const run = (game, n, input) => {
  for (let i = 0; i < n; i++) game.step(input);
};
const mass = (g) => g.cells.reduce((sum, c) => sum + c.water + c.ice, 0) + g.evaporated;
const close = (x, y) => assert(Math.abs(x - y) < 1e-7, x + ' vs ' + y);
test('SYS-01 finite water, impermeable stone, accounting', () => {
  const g = new Field(13, 7);
  for (let i = 0; i < 7; i++) g.at(6, i).solid = true;
  g.add(g.at(3, 3), 5);
  run(g, 60);
  assert(g.at(4, 3).water > 0);
  assert(g.cells.filter((c) => c.x > 6).every((c) => !c.water));
  g.add(g.at(10, 2), 2);
  run(g, 80);
  close(mass(g), 7);
  close(
    g.cells.filter((c) => c.x < 6).reduce((s, c) => s + c.water, 0),
    5,
  );
});
test('SYS-02 ice mass, collision, thaw and underfoot rescue', () => {
  const game = new Game(),
    g = game.grid,
    c = g.at(10, 9);
  assert(blocked(c) && conducts(c));
  const amount = c.water;
  g.apply(c, 1, 1);
  assert(!blocked(c) && !conducts(c));
  close(c.ice, amount);
  game.p.x = c.x;
  g.apply(c, 3, 1);
  assert(blocked(c) && conducts(c));
  close(c.water, amount);
  game.step();
  assert(game.free(game.p, game.p.x, game.p.y));
});
test('SYS-03/04 pulses advance one cell per tick, respect breaks, dissipate and stop at range', () => {
  for (const cut of ['dry', 'ice', 'steam', 'none']) {
    const g = new Field(24, 1);
    for (const c of g.cells) c.water = 1;
    const link = g.at(4, 0),
      target = g.at(8, 0);
    // Recessed pools keep the gap dry after evaporation.
    for (const c of g.cells) if (c !== link) c.level = -1;
    if (cut === 'none') link.level = -1;
    target.receiver = true;
    if (cut === 'dry') link.water = 0;
    if (cut === 'ice') g.apply(link, 1, 1);
    if (cut === 'steam') g.apply(link, 3, 1.65);
    g.apply(g.at(0, 0), 2, 1);
    run(g, 8);
    assert(!target.power);
    g.step();
    assert.equal(!!target.power, cut === 'none');
    run(g, 6);
    assert(!g.at(14, 0).charge);
    run(g, 30);
    assert(g.cells.every((c) => !c.charge));
  }
});
test('SYS-05 fire spreads, wet fuel stops burning, ash is permanent', () => {
  const g = new Field(3, 1),
    [a, b] = g.cells;
  a.fuel = 30;
  b.fuel = 12;
  g.apply(a, 3, 1);
  run(g, 12);
  assert(b.fire && a.fuel < 30);
  g.apply(a, 0, 1);
  assert(!a.fire);
  run(g, 60);
  assert.equal(b.fuel, 0);
  g.apply(b, 3, 1);
  assert(!b.fire);
});
test('SYS-06 finite steam spreads, scalds, clears', () => {
  const game = new Game(5),
    g = game.grid,
    c = g.at(4, 9);
  g.add(c, 1);
  const total = mass(g);
  g.apply(c, 3, 1);
  assert(c.steam && c.water < 1);
  run(game, 6);
  assert(game.p.hp < 100 && g.at(5, 9).steam > 0);
  run(g, 100);
  close(mass(g), total + g.added - 1);
  assert(g.cells.every((c) => !c.steam));
});
test('SYS-07 focus pushes crate onto latch, mass and wall collision constrain displacement', () => {
  const a = new Game(3, [[4, 0, 1]]),
    b = a.crates[0];
  a.cast({ x: 9, y: 9.5 });
  run(a, 60);
  assert(a.plate.power && distance(a.plate, b) < 0.6);
  const light = body('crawler', 4, 8);
  a.affect(light, 4, 1, 0);
  const heavy = body('warden', 4, 8);
  a.affect(heavy, 4, 1, 0);
  assert(light.vx > heavy.vx);
  a.move(b, 60, 0);
  assert(a.free(b, b.x, b.y) && b.x < 19);
  const alt = new Game(3);
  alt.p.x = 12.5;
  alt.step();
  assert(alt.plate.power);
});
test('SYS-08 displacement conserves water; pushed liquid can bridge a missing link', () => {
  const g = new Field(5, 1);
  g.at(0, 0).water = 2;
  g.at(2, 0).metal = g.at(2, 0).receiver = true;
  g.at(3, 0).solid = true;
  g.push(g.at(0, 0), 0, 1);
  close(g.at(1, 0).water, 0.75);
  g.push(g.at(1, 0), 0, 0.2);
  g.push(g.at(2, 0), 0, 1);
  close(g.at(3, 0).water, 0);
  g.apply(g.at(0, 0), 2, 1);
  run(g, 3);
  assert(g.at(2, 0).power);
  close(mass(g), 2);
});
test('SPELL-01/02 all 80 equations, real costs, geometry and finite outcomes', () => {
  const volumes = [];
  for (let i = 0; i < 80; i++) {
    const terms = [i % 5, Math.floor(i / 5) % 4, Math.floor(i / 20)],
      s = spell(terms),
      a = new Game(5, [terms]);
    assert(a.cast({ x: 8, y: 9.5 }));
    close(a.p.mana, 100 - s.cost);
    run(a, 170);
    assert.equal(a.shots.length + a.zones.length, 0);
    assert(a.grid.cells.every((c) => [c.temp, c.water, c.charge, c.ice, c.steam].every(Number.isFinite)));
    if (!s.e) volumes.push(a.grid.added);
  }
  assert(volumes[1] > volumes[0] && volumes[4] < volumes[8] && volumes[12] > volumes[0]);
  assert(!available(0, 0, 4) && available(2, 0, 4));
});
test('SPELL-03 insufficient mana, cooldown, non-playing state', () => {
  const a = new Game();
  assert(a.cast(a.p));
  assert(!a.cast(a.p));
  close(a.p.mana, 91);
  run(a, 30);
  a.p.mana = 0;
  assert(!a.cast(a.p));
  assert.equal(a.events.at(-1).label, 'Dry');
  a.p.mana = 50;
  a.state = 'dead';
  assert(!a.cast(a.p));
  close(a.p.mana, 50);
});
test('COM-01 attack windows and damage for all five enemies; cover intercepts shots', () => {
  for (const type of ['crawler', 'wisp', 'stalker', 'warden', 'regulator']) {
    const g = new Game(5),
      a = body(type, 6.5, 9.5);
    g.foes = [a];
    g.step();
    assert.equal(a.wind, a.tell);
    run(g, a.tell - 1);
    assert.equal(g.p.hp, 100);
    run(g, 28);
    assert(g.p.hp < 100 && a.cd > 0, type);
  }
  const g = new Game(5);
  g.foes = [body('wisp', 7.5, 9.5)];
  g.step();
  g.crates = [body('crate', 6, 9.5)];
  run(g, 100);
  assert.equal(g.p.hp, 100);
  assert(g.crates[0].hp < 55);
});
test('COM-02 wet shock scales damage and stun; insulation reduces it', () => {
  const g = new Game(),
    a = body('crawler', 1, 1),
    b = body('crawler', 1, 1),
    d = body('stalker', 1, 1);
  b.damp = d.damp = 60;
  for (const v of [a, b, d]) g.affect(v, 2, 1, 0);
  assert(a.hp > b.hp && !a.stun && b.stun > d.stun && d.max - d.hp < b.max - b.hp);
});
test('COM-03/MAP-01 walk from the first checkpoint to victory, including boss phases and retry', () => {
  const g = new Game(4);
  run(g, 2200);
  assert.equal(g.state, 'dead');
  g.load(4);
  assert(!g.shots.length && !g.zones.length && g.foes[0].hp === 510 && g.p.hp === 100);
  g.load(0);
  const seen = new Set(),
    phases = new Set();
  for (let i = 0; i < 9000 && g.state === 'playing'; i++) {
    seen.add(g.level);
    if (g.level === 4) phases.add(g.phase);
    const { input, target, spell } = route(g);
    g.slot = spell;
    if (g.level >= 3) g.slots[3] = [3, 0, 1];
    if (target) g.cast(target);
    g.step(input);
  }
  assert.deepEqual([...seen], [0, 1, 2, 3, 4]);
  assert.deepEqual([...phases], [1, 2, 3]);
  assert.equal(g.state, 'won');
});
test('PERF-01 stress finite liquid, charge, combustion and sustained casts', () => {
  const g = new Game(5, [[2, 3, 3]]);
  g.foes = [];
  const begin = performance.now();
  for (let i = 0; i < 3600; i++) {
    if (i % 240 === 0)
      for (const c of g.grid.cells)
        if (!c.solid) {
          c.fuel = 33;
          g.grid.apply(c, c.i % 3 ? 0 : 3, 1);
          if (c.i % 4 === 0) g.grid.apply(c, 2, 1);
        }
    g.p.hp = 100;
    g.cast(g.p);
    g.step();
    g.events.length = 0;
    assert(g.grid.pending.length <= 320 && g.shots.length <= 80 && g.zones.length <= 40);
  }
  assert.equal(g.time, 3600);
  assert(g.grid.cells.every((c) => c.water >= 0 && c.water <= 5 && c.temp >= -120 && c.temp <= 160));
  console.log('3600 stress steps, ms:', Math.round(performance.now() - begin));
});
