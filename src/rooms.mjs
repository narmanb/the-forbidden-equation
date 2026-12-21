import { Field } from './fields.mjs';
export const areas = [
  'The Intake Hall',
  'The Flood Archive',
  'The Furnace Gallery',
  'The Inversion Lab',
  'Heart of the Equation',
  'The Testing Vault',
  'Storm Gardens',
];
export const notes = [
  'The first law was written in rain.',
  'We sealed the western stacks. Water kept the memory of every wire.',
  'The order fed the sun below until the wells boiled dry.',
  'We mistook the weight of light for the will of a god.',
  'The last equation is still trying to balance itself.',
  'The order left this vault outside of time.',
  'The glasshouse drank lightning long before the order learned to bottle it.',
];
export const tips = [
  'Aim Water at the marked basin. Ice the dark channel with Cold, then walk across. Spark the copper relay beyond.',
  'Spark the canal near the caged relay. Ice interrupts current. Cross on ice or burn the northern roots.',
  'Cool the glowing vents with Cold or Water. Burn the roots and silence the gallery.',
  'Force a crate onto the gold plate or stand on it yourself. The latch stays open. Try a Focus bolt.',
  'Dodge the radial volleys. Charge a relay to break the shield for a few seconds. Force staggers armor.',
  'Experiment freely. Reset the room or summon new targets from Pause. Tap Log to inspect reactions.',
  'Stand on the gold plate to flood the wire gap, or fill it yourself. Spark the west rod or wait for lightning. Freeze the river or break the cracked shortcut with steam.',
];
export function room(index, emit) {
  const w = index === 0 ? 27 : 31,
    h = 19,
    grid = new Field(w, h, emit),
    spawns = [];
  const tile = (x, y, flags) => Object.assign(grid.at(x, y), flags);
  const rect = (x, y, a, b, flags) => {
    for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) tile(i, j, flags);
  };
  const wall = { solid: true, kind: 'wall' },
    pillar = { solid: true, kind: 'pillar' };
  const pool = { level: -1.4, water: 1.38 },
    river = { level: -3, water: 2.98, deep: true };
  const root = { solid: true, kind: 'root', fuel: 22 },
    wire = { metal: true },
    relay = { metal: true, receiver: true };
  const oil = { fuel: 45, kind: 'oil' },
    vent = { vent: true, metal: true, temp: 75 };
  const spawn = (type, x, y) => spawns.push([type, x + 0.5, y + 0.5]);
  for (let i = 0; i < w; i++)
    for (let j = 0; j < h; j++) {
      if (i < 2 || i >= w - 2 || j < 2 || j >= h - 2) tile(i, j, wall);
      else if (
        ((i === 2 || i === w - 3) && [4, 13].includes(j)) ||
        ([3, 8, w - 9, w - 4].includes(i) && [2, 16].includes(j))
      )
        tile(i, j, pillar);
    }
  const exit = tile(w - 2, 9, { ...wall, gate: index < 4 || index === 6 });
  if (index !== 5) {
    tile(w - 3, 8, pillar);
    tile(w - 3, 10, pillar);
  }
  tile(4, 4, { heal: true });
  function pocket(x, y) {
    tile(x, y, { ...pool, water: 1.65, kettle: true });
    tile(x - 1, y, wall);
    tile(x, y - 1, wall);
    tile(x + 1, y, { solid: true, kind: 'fracture', integrity: 26 });
  }
  function iron(x, y) {
    spawns.push(['crate', x + 0.5, y + 0.5, 'iron']);
  }
  if (index === 0) {
    pocket(6, 6);
    tile(7, 6, { rune: true });
    iron(5, 11);
    rect(4, 11, 3, 1, wire);
    rect(10, 2, 2, 15, river);
    tile(10, 3, { source: true });
    rect(8, 2, 2, 5, wall);
    rect(8, 12, 2, 5, wall);
    tile(7, 9, { basin: true, level: -2 });
    rect(15, 5, 6, 2, pool);
    rect(18, 6, 1, 4, wire);
    tile(18, 9, relay);
    rect(15, 11, 2, 1, wall);
    rect(20, 9, 1, 4, wall);
    spawn('crate', 6, 12);
    spawn('crawler', 16, 8);
    spawn('crawler', 22, 12);
  } else if (index === 1) {
    rect(12, 2, 3, 15, river);
    rect(12, 4, 3, 2, { ...root, water: 0, level: 0, deep: false });
    rect(6, 8, 6, 2, pool);
    rect(7, 10, 2, 3, pool);
    tile(8, 11, { source: true });
    tile(14, 3, { source: true });
    rect(8, 12, 5, 1, wall);
    rect(8, 14, 5, 1, wall);
    rect(8, 12, 1, 3, wall);
    rect(9, 13, 4, 1, { ...wire, deep: false, water: 0, level: 0 });
    tile(9, 13, relay);
    for (const x of [6, 18, 23]) for (const y of [6, 12]) rect(x, y, 3, 1, { ...wall, kind: 'shelf' });
    rect(17, 7, 9, 3, pool);
    tile(24, 8, { source: true });
    spawn('crawler', 8, 7);
    spawn('stalker', 19, 9);
    spawn('crawler', 22, 8);
    spawn('stalker', 26, 13);
  } else if (index === 2) {
    for (const x of [9, 19]) {
      rect(x, 2, 2, 6, wall);
      rect(x, 11, 2, 6, wall);
      rect(x, 8, 2, 3, root);
      rect(x - 2, 9, 2, 1, oil);
      rect(x + 2, 8, 3, 1, oil);
      for (const y of [5, 13]) {
        tile(x + 4, y, vent);
        rect(x + 3, y + 1, 3, 1, oil);
      }
    }
    rect(14, 8, 2, 3, pool);
    pocket(8, 4);
    iron(6, 13);
    spawn('wisp', 7, 6);
    spawn('wisp', 14, 12);
    spawn('warden', 15, 6);
    spawn('wisp', 23, 9);
    spawn('warden', 26, 12);
  } else if (index === 3) {
    rect(5, 6, 8, 1, wall);
    rect(5, 12, 8, 1, wall);
    rect(15, 2, 2, 6, wall);
    rect(15, 11, 2, 6, wall);
    rect(7, 9, 6, 1, wire);
    tile(12, 9, { plate: true });
    spawn('crate', 8, 9);
    for (const x of [19, 24]) {
      rect(x, 5, 1, 3, pillar);
      rect(x, 11, 1, 3, pillar);
      spawn('crate', x, 9);
    }
    iron(7, 14);
    tile(10, 14, { solid: true, kind: 'fracture', integrity: 26 });
    spawn('stalker', 10, 4);
    spawn('warden', 14, 10);
    spawn('warden', 21, 8);
    spawn('stalker', 24, 4);
    spawn('stalker', 25, 14);
  } else if (index === 4) {
    for (const y of [5, 13]) {
      rect(8, y, 15, 1, wire);
      rect(10, y - 1, 3, 3, pool);
      rect(18, y - 1, 3, 3, pool);
      tile(15, y, relay);
      tile(23, y, vent);
      tile(7, y, vent);
      for (const x of [6, 24]) tile(x, y, pillar);
    }
    spawn('regulator', 17, 9);
    spawn('crate', 9, 11);
  } else if (index === 6) {
    // A glass-covered conductor only accepts pulses from the exposed west end.
    rect(7, 7, 3, 1, wire);
    tile(7, 7, { rod: true });
    tile(10, 7, { level: -1.8, sluice: true });
    rect(11, 7, 4, 1, { ...wire, buried: true });
    tile(14, 7, relay);
    tile(6, 11, { plate: true, hold: true });
    iron(10, 10);
    spawn('crate', 4, 11);
    rect(17, 2, 2, 15, river);
    tile(18, 3, { source: true });
    rect(17, 12, 2, 2, { deep: false, water: 0, level: 0 });
    rect(17, 12, 1, 2, wall);
    pocket(16, 13);
    for (const x of [4, 12, 21, 26]) for (const y of [5, 15]) tile(x, y, pillar);
    rect(21, 7, 5, 2, pool);
    rect(20, 12, 4, 1, oil);
    rect(24, 11, 1, 3, root);
    spawn('crawler', 13, 11);
    spawn('stalker', 23, 10);
    spawn('wisp', 26, 6);
    for (const x of [3, 5, 8, 13, 15, 20, 22, 25, 27])
      for (const y of [3, 14]) {
        const c = grid.at(x, y);
        if (!c.solid && !c.water) c.bloom = true;
      }
  } else {
    pocket(6, 4);
    iron(8, 11);
    tile(10, 11, { solid: true, kind: 'fracture', integrity: 26 });
    iron(4, 13);
    rect(11, 2, 2, 11, river);
    tile(12, 3, { source: true });
    rect(6, 6, 5, 2, pool);
    rect(13, 6, 6, 1, wire);
    tile(18, 6, relay);
    tile(7, 9, { level: -2, basin: true, deep: true });
    rect(5, 12, 5, 1, oil);
    rect(9, 13, 2, 1, root);
    rect(14, 10, 6, 1, wire);
    tile(19, 10, { plate: true });
    spawn('crate', 16, 10);
    spawn('crate', 6, 14);
    tile(21, 12, vent);
    rect(22, 8, 4, 2, pool);
    for (const [i, type] of ['crawler', 'warden', 'wisp', 'stalker'].entries())
      spawn(type, 23 + (i % 2) * 3, 4 + i * 3);
  }
  if (index !== 5) tile(w - 5, 3, { rune: true });
  return { grid, spawns, exit };
}
