import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game, body } from '../src/game.mjs';
import { distance } from '../src/fields.mjs';
function wait(g, n) {
  while (n-- > 0) g.step();
}
test('Confinement converts steam to fracture damage, releasing it into the breach', () => {
  for (const closed of [true, false]) {
    const g = new Game(0);
    if (!closed) g.grid.at(5, 6).solid = false;
    g.slot = 3;
    g.cast({ x: 6.5, y: 6.5 });
    wait(g, 30);
    assert.equal(g.grid.at(7, 6).solid, !closed);
  }
});
test('Heavy iron takes more force to move and can fracture stone by impact', () => {
  const g = new Game(5),
    a = g.crates.find((a) => a.material === 'iron');
  g.affect(a, 4, 1.65, 0);
  wait(g, 30);
  assert(!g.grid.at(10, 11).solid);
  const wood = body('crate', 7, 6);
  g.affect(wood, 4, 1.65, 0);
  assert(wood.vx > (29 * 1.65) / a.mass);
  assert(g.free(wood, 11.5, 7.5));
  assert(!g.free(a, 11.5, 7.5));
});
test('Wood carries fire to oil and is extinguished by water', () => {
  const g = new Game(5),
    a = g.crates.find((a) => a.material === 'wood');
  a.x = 5.5;
  a.y = 12.5;
  g.affect(a, 3, 1, 0);
  wait(g, 6);
  assert(g.grid.at(5, 12).fire && a.burn);
  g.affect(a, 0, 1, 0);
  g.grid.apply(g.grid.at(5, 12), 0, 1);
  wait(g, 6);
  assert(!a.burn && !g.grid.at(5, 12).fire);
});
test('Temporary magnetic attraction moves iron, leaving wood still', () => {
  const g = new Game(5);
  const a = body('crate', 4.5, 7.5, 'iron'),
    b = body('crate', 7.5, 7.5, 'iron'),
    w = body('crate', 4.5, 5.5);
  g.crates = [a, b, w];
  wait(g, 6);
  g.grid.apply(g.grid.at(a.x, a.y), 2, 1);
  wait(g, 50);
  assert(a.magnet > 0 && b.x < 7 && w.y === 5.5);
  wait(g, 180);
  assert(!a.magnet);
});
test('Gardens relay cannot be hit directly. Wet bodies, but not dry ones, bridge the gap', () => {
  for (const damp of [0, 120]) {
    const g = new Game(6),
      a = body('stalker', 10.5, 7.5);
    a.damp = damp;
    a.stun = 110;
    g.foes = [a];
    g.grid.apply(g.receivers[0], 2, 1);
    wait(g, 6);
    assert(!g.receivers[0].power);
    g.grid.apply(g.rod, 2, 1);
    wait(g, 60);
    assert.equal(!!g.receivers[0].power, !!damp);
  }
});
test('A Focus Force bolt slides iron into the break before a natural lightning strike', () => {
  const g = new Game(6, [[4, 0, 1]]);
  g.p.x = 10.5;
  g.p.y = 13.5;
  g.cast(g.crates[0]);
  wait(g, 100);
  assert.equal(g.sluice.contact, 'iron');
  assert(!g.sluice.water);
  wait(g, 320);
  assert(g.receivers[0].power);
});
test('Garden plate feeds a finite channel only while weighted', () => {
  const g = new Game(6);
  g.p.x = 6.5;
  g.p.y = 11.5;
  wait(g, 12);
  assert(g.sluice.water > 0 && g.sluice.source);
  g.p.x = 6;
  g.p.y = 9;
  wait(g, 12);
  assert(!g.sluice.source && g.sluice.water > 0);
});
test('Storm Gardens from entry to harvest with standard spells', () => {
  const g = new Game(6);
  for (let i = 0; i < 2400 && g.state === 'playing'; i++) {
    const a = g.foes
      .filter((a) => distance(a, g.p) < 7.8 && g.grid.clear(g.p, a))
      .sort((a, b) => distance(a, g.p) - distance(b, g.p))[0];
    if (a) {
      g.slot = a.type === 'wisp' ? 0 : 3;
      g.cast(a);
      g.step();
      continue;
    }
    if (!g.receivers[0].power) {
      g.slot = g.sluice.water ? 2 : 0;
      g.cast(g.slot ? g.rod : g.sluice);
      g.step();
      continue;
    }
    if (g.p.x > 12 && g.p.x < 19 && (!g.grid.at(17, 9).ice || !g.grid.at(18, 9).ice)) {
      g.slot = 1;
      g.cast({ x: 18, y: 9.5 });
      g.step();
      continue;
    }
    g.step({ x: 1, y: Math.abs(g.p.y - 9.5) > 0.12 ? Math.sign(9.5 - g.p.y) : 0 });
  }
  assert.equal(
    g.state,
    'harvest',
    JSON.stringify([g.objectives(), g.p.x, g.p.y, g.p.hp, g.foes.map((a) => [a.x, a.y])]),
  );
});
test('Moving cover transfers momentum to a second crate and can damage enemies', () => {
  for (const type of ['crate', 'crawler']) {
    const g = new Game(5),
      a = body('crate', 5.5, 8.5, 'iron'),
      b = body(type, 7, 8.5);
    g.foes = type === 'crate' ? [] : [b];
    g.crates = type === 'crate' ? [a, b] : [a];
    g.affect(a, 4, 1.65, 0);
    wait(g, 5);
    assert(b.vx > 0 && distance(a, b) >= a.r + b.r);
    if (type === 'crawler') assert(b.hp < b.max);
  }
});
