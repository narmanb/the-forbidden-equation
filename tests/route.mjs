import { distance } from '../src/fields.mjs';
// A deterministic player: walk to landmarks, hold casts on visible targets and dodge tells.
export function route(g) {
  const { p, level: l, grid, foes } = g;
  const input = {},
    order = (a, b) => distance(a, p) - distance(b, p);
  let goal = { x: g.exit.x, y: g.exit.y },
    spell = 3,
    target,
    hold = false;
  const near = (x, y) => distance(p, { x, y }) < 0.3;
  const shoot = (x, y, e) => {
    target = { x, y };
    spell = e;
    hold = true;
  };
  if (l === 0) {
    if (!g.pool.filled) shoot(7.5, 9.5, 0);
    else if (p.x < 12.5 && !grid.at(11, 9).ice) shoot(11, 9.5, 1);
    else if (p.x > 12.5 && !g.receivers[0].power) shoot(18.5, 9.5, 2);
    else if (p.x >= 17 && p.x < 21.5) goal = { x: 21.7, y: 7.6 };
  } else if (l === 1) {
    if (!g.receivers[0].power) {
      if (p.x < 8) goal = { x: 9.5, y: 9.5 };
      else shoot(13.5, 10.5, 2);
    } else if (p.x < 15.3 && (!grid.at(14, 9).ice || !grid.at(12, 9).ice)) shoot(13.5, 9.5, 1);
  } else if (l === 2) {
    const vent = grid.cells.find((c) => c.vent && c.x < Math.floor(p.x) + 5);
    const root = grid.cells.find((c) => c.kind === 'root' && c.solid && Math.floor(c.y) === 9);
    if (vent && grid.clear(p, vent)) shoot(vent.x, vent.y, 0);
    else if (root && root.x - p.x < 6) shoot(root.x, root.y, 3);
  } else if (l === 3) {
    if (g.crates.some((a) => Math.abs(a.y - p.y) < 0.8 && a.x > p.x && a.x - p.x < 5))
      shoot(g.crates.find((a) => Math.abs(a.y - p.y) < 0.8 && a.x > p.x && a.x - p.x < 5).x, 9.5, 3);
  } else if (l === 4) {
    goal = { x: 13, y: 9.5 };
    const relay = g.receivers[0];
    if (p.x >= 13 && !g.breached) shoot(relay.x, relay.y, 2);
  }
  let foe = foes.filter((a) => distance(a, p) < 7.9 && grid.clear(p, a)).sort(order)[0];
  if (foe && (!target || l !== 4 || distance(p, foe) < 1.5)) {
    shoot(foe.x, foe.y, foe.type === 'wisp' ? 0 : 3);
    if (foe.type === 'regulator') {
      if (p.x < 13) hold = false;
      else if (foe.wind > 0 && foe.wind < 5 && p.dodge === 0) {
        input.dash = true;
        input.y = p.y >= 9.5 ? -1 : 1;
      }
    }
  }
  if (l < 4 && p.x > g.grid.w - 6 && foes.length && !foe) goal = foes.slice().sort(order)[0];
  if (!hold) {
    input.x = Math.sign(goal.x - p.x);
    input.y = Math.abs(goal.y - p.y) > 0.09 ? Math.sign(goal.y - p.y) : 0;
  }
  return { input, target, spell };
}
