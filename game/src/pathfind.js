// Emberfall Tactics — movement: breadth-first search over terrain costs.
// Returns a Map "x,y" -> cost for every tile reachable within the unit's move.

import { COLS, ROWS } from './constants.js';
import { inBounds, key } from './utils.js';
import { moveCost } from './terrain.js';
import { unitAt } from './state.js';

export function reachableTiles(game, unit) {
  const out = new Map();
  const start = key(unit.x, unit.y);
  out.set(start, 0);
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (queue.length) {
    const cur = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (!inBounds(nx, ny, COLS, ROWS)) continue;
      const step = moveCost(game.terrain, nx, ny);
      if (!Number.isFinite(step)) continue;
      const total = cur.cost + step;
      if (total > unit.move) continue;
      const k = key(nx, ny);
      if (out.has(k) && out.get(k) <= total) continue;
      const occupant = unitAt(game, nx, ny);
      if (occupant && occupant.id !== unit.id) continue;
      out.set(k, total);
      queue.push({ x: nx, y: ny, cost: total });
    }
  }
  out.delete(start);
  return out;
}

// The cheapest reachable tile (or the unit's own tile) closest to a target.
export function bestApproachTile(game, unit, tx, ty) {
  const tiles = reachableTiles(game, unit);
  let best = { x: unit.x, y: unit.y, d: Math.abs(unit.x - tx) + Math.abs(unit.y - ty) };
  for (const k of tiles.keys()) {
    const [x, y] = k.split(',').map(Number);
    const d = Math.abs(x - tx) + Math.abs(y - ty);
    if (d < best.d) best = { x, y, d };
  }
  return best;
}
