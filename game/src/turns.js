// Emberfall Tactics — turn flow: initiative order, round rollover, hazards,
// and the handoff between the player's turn and the enemy phase.
// Each unit gets exactly one turn per round (turnTaken); acting out of order
// with a later unit simply spends that unit's turn early.

import { TEAM_ENEMY, TEAM_PLAYER, LAVA_DAMAGE } from './constants.js';
import { aliveOf, currentUnit, rebuildOrder, unitById, log, checkEnd } from './state.js';
import { terrainAt } from './terrain.js';
import { aiTakeTurn } from './ai.js';
import { tickCooldowns } from './abilities.js';

export function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function applyHazards(game, unit) {
  if (!unit.alive) return;
  const t = terrainAt(game.terrain, unit.x, unit.y);
  if (t.id === 'lava') {
    unit.hp -= LAVA_DAMAGE;
    game.floats.push({ x: unit.x, y: unit.y, text: '-' + LAVA_DAMAGE + ' LAVA', color: '#fb923c', life: 1 });
    log(game, unit.name + ' stands in lava and takes ' + LAVA_DAMAGE + ' damage.');
    if (unit.hp <= 0) {
      unit.hp = 0;
      unit.alive = false;
      log(game, unit.name + ' is consumed by the lava!');
    }
  }
  if (unit.burning > 0) {
    unit.hp -= unit.burning;
    game.floats.push({ x: unit.x, y: unit.y, text: '-' + unit.burning + ' BURN', color: '#f97316', life: 1 });
    log(game, unit.name + ' burns for ' + unit.burning + '.');
    unit.burning = 0;
    if (unit.hp <= 0) {
      unit.hp = 0;
      unit.alive = false;
      log(game, unit.name + ' burns out.');
    }
  }
  for (const b of game.burnTiles) {
    if (b.x === unit.x && b.y === unit.y) {
      unit.hp -= 4;
      game.floats.push({ x: unit.x, y: unit.y, text: '-4 FIRE', color: '#f97316', life: 1 });
      if (unit.hp <= 0) {
        unit.hp = 0;
        unit.alive = false;
        log(game, unit.name + ' is consumed by the burning ground!');
      }
      break;
    }
  }
}

// Finish one unit's turn (defaults to the current unit) and move on.
export function endUnitTurn(game, unit) {
  const u = unit || currentUnit(game);
  if (u) {
    applyHazards(game, u);
    u.turnTaken = true;
    u.hasMoved = true;
    u.hasActed = true;
  }
  checkEnd(game);
  if (game.phase === 'victory' || game.phase === 'defeat') return;
  advance(game);
}

export function advance(game) {
  // Step to the next living unit that has not taken its turn this round.
  for (let steps = 0; steps <= game.order.length; steps++) {
    game.orderIndex++;
    if (game.orderIndex >= game.order.length) {
      game.orderIndex = 0;
      game.round++;
      for (const u of game.units) {
        u.hasMoved = false;
        u.hasActed = false;
        u.turnTaken = false;
      }
      tickCooldowns(game);
      game.burnTiles = game.burnTiles.filter((b) => --b.turns > 0);
      rebuildOrder(game);
      log(game, '— Round ' + game.round + ' —');
    }
    const next = currentUnit(game);
    if (next && next.alive && !next.turnTaken) break;
  }
  const unit = currentUnit(game);
  if (!unit) return;
  game.phase = unit.team === TEAM_PLAYER ? 'player' : 'enemy';
  if (unit.team === TEAM_PLAYER) {
    game.selectedId = unit.id;
    game.cursor = { x: unit.x, y: unit.y };
  }
}

// Run the whole enemy phase (called after the last player unit ends its turn).
export async function runEnemyPhase(game, onUpdate) {
  const speed = game.autoplay ? 90 : 420;
  while (game.phase === 'enemy' && !game.result) {
    const unit = currentUnit(game);
    if (!unit || !unit.alive || unit.turnTaken) {
      advance(game);
      continue;
    }
    await delay(speed);
    if (game.phase !== 'enemy') break;
    aiTakeTurn(game, unit);
    onUpdate && onUpdate();
    await delay(speed);
    endUnitTurn(game, unit);
    onUpdate && onUpdate();
  }
  if (game.phase === 'player') {
    const unit = currentUnit(game);
    if (unit) log(game, unit.name + ' — your move.');
  }
}

export function skipToNextPlayerUnit(game) {
  const start = game.orderIndex;
  for (let i = 0; i < game.order.length; i++) {
    game.orderIndex = (start + 1 + i) % game.order.length;
    const u = currentUnit(game);
    if (u && u.alive && u.team === TEAM_PLAYER && !u.turnTaken) {
      game.selectedId = u.id;
      game.cursor = { x: u.x, y: u.y };
      game.phase = 'player';
      return u;
    }
  }
  return null;
}

export function endPlayerTurn(game) {
  // Mark every living player unit done, then hand over to the enemy phase.
  for (const u of aliveOf(game, TEAM_PLAYER)) {
    u.turnTaken = true;
    u.hasActed = true;
    u.hasMoved = true;
  }
  log(game, 'End turn — the Cinderfiends move.');
  let guard = 0;
  while (guard++ < 40) {
    const unit = currentUnit(game);
    if (unit && unit.alive && unit.team === TEAM_ENEMY && !unit.turnTaken) break;
    advance(game);
    if (game.phase === 'player') break;
    if (game.result) break;
  }
}
