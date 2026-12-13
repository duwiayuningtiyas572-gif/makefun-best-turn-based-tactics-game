// Emberfall Tactics — enemy AI: a simple tactical brain.
// Each enemy closes on the weakest reachable player unit, prefers high ground
// for ranged types, and attacks when in range. Brutes charge the nearest.

import { TEAM_PLAYER } from './constants.js';
import { manhattan } from './utils.js';
import { aliveOf } from './state.js';
import { canAttack, resolveAttack } from './combat.js';
import { bestApproachTile } from './pathfind.js';
import { terrainAt } from './terrain.js';

function scoreTarget(game, enemy, target) {
  // Prefer low HP, then close distance, then low defense.
  const d = manhattan(enemy.x, enemy.y, target.x, target.y);
  return target.hp * 2 + d * 3 + target.defense * 4;
}

export function aiTakeTurn(game, enemy) {
  if (!enemy.alive) return;
  const players = aliveOf(game, TEAM_PLAYER);
  if (!players.length) return;
  players.sort((a, b) => scoreTarget(game, enemy, a) - scoreTarget(game, enemy, b));
  const target = players[0];

  // Move: step toward the target, preferring a tile in attack range.
  const approach = bestApproachTile(game, enemy, target.x, target.y);
  const inRangeAfter = manhattan(approach.x, approach.y, target.x, target.y) <= enemy.range;
  if ((approach.x !== enemy.x || approach.y !== enemy.y) &&
      (inRangeAfter || manhattan(enemy.x, enemy.y, target.x, target.y) > enemy.range)) {
    enemy.x = approach.x;
    enemy.y = approach.y;
    enemy.hasMoved = true;
  }
  // Ranged types step onto high ground when it is adjacent and free.
  if (enemy.range > 1) {
    const cur = terrainAt(game.terrain, enemy.x, enemy.y);
    if (cur.id !== 'high') {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = enemy.x + dx;
        const ny = enemy.y + dy;
        if (nx < 0 || ny < 0 || nx > 11 || ny > 8) continue;
        if (terrainAt(game.terrain, nx, ny).id === 'high' &&
            !game.units.some((u) => u.alive && u.x === nx && u.y === ny)) {
          enemy.x = nx;
          enemy.y = ny;
          break;
        }
      }
    }
  }
  // Attack the weakest target in range.
  const victims = players.filter((p) => canAttack(game, enemy, p));
  victims.sort((a, b) => a.hp - b.hp);
  if (victims.length) {
    resolveAttack(game, enemy, victims[0]);
  } else {
    game.log.push(enemy.name + ' prowls closer to ' + target.name + '.');
  }
  enemy.hasActed = true;
}
