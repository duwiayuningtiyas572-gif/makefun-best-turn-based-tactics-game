// Emberfall Tactics — terrain grid: building, queries, costs and line of sight.
// The board is a flat array of terrain ids, row-major, length COLS * ROWS.

import { COLS, ROWS, TERRAIN } from './constants.js';
import { inBounds } from './utils.js';

export function makeTerrain(fillId, patches) {
  const grid = new Array(COLS * ROWS).fill(fillId);
  for (const p of patches || []) {
    for (let y = p.y0; y <= p.y1; y++) {
      for (let x = p.x0; x <= p.x1; x++) {
        if (inBounds(x, y, COLS, ROWS)) grid[y * COLS + x] = p.id;
      }
    }
  }
  return grid;
}

export function terrainAt(terrain, x, y) {
  if (!inBounds(x, y, COLS, ROWS)) return null;
  return TERRAIN[terrain[y * COLS + x]] || TERRAIN.plain;
}

export function moveCost(terrain, x, y) {
  const t = terrainAt(terrain, x, y);
  return t ? t.cost : Infinity;
}

export function blocksSight(terrain, x, y) {
  const t = terrainAt(terrain, x, y);
  return t ? t.id === 'water' : true;
}

// Bresenham line, excluding the start tile. Water in between blocks ranged attacks.
export function lineBlocked(terrain, ax, ay, bx, by) {
  let x = ax;
  let y = ay;
  const dx = Math.abs(bx - ax);
  const dy = -Math.abs(by - ay);
  const sx = ax < bx ? 1 : -1;
  const sy = ay < by ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    if (x === bx && y === by) return false;
    if (!(x === ax && y === ay) && blocksSight(terrain, x, y)) return true;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
}

export function terrainName(id) {
  return (TERRAIN[id] || TERRAIN.plain).name;
}

export function terrainLabel(id) {
  return (TERRAIN[id] || TERRAIN.plain).label;
}
