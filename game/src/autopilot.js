// Emberfall Tactics — autopilot: plays a mission hands-free (?autoplay=1).
// Each player unit moves toward the weakest enemy, uses its ability when it
// clearly helps, attacks when in range, then ends the turn. Loops until the
// mission ends in victory or defeat. Used by the cold-play test.

import { TEAM_PLAYER } from './constants.js';
import { manhattan } from './utils.js';
import { aliveOf, currentUnit, unitAt } from './state.js';
import { canAttack, resolveAttack } from './combat.js';
import { bestApproachTile, reachableTiles } from './pathfind.js';
import { abilityReady, useAbility, spawnHitParticles } from './abilities.js';
import { endUnitTurn, runEnemyPhase, delay } from './turns.js';
import { terrainAt } from './terrain.js';

function weakestEnemy(game) {
  const foes = aliveOf(game, 'cinder');
  if (!foes.length) return null;
  foes.sort((a, b) => a.hp - b.hp);
  return foes[0];
}

function autopilotAct(game, unit, onUpdate) {
  if (!unit.alive) return;
  const foe = weakestEnemy(game);
  if (!foe) return;
  // Ability first when it clearly helps.
  if (abilityReady(unit)) {
    if (unit.ability.id === 'ignite') {
      // Aim at the densest cluster of enemies within range.
      let best = null;
      let bestCount = 0;
      for (const e of aliveOf(game, 'cinder')) {
        if (manhattan(unit.x, unit.y, e.x, e.y) > unit.ability.range) continue;
        let count = 0;
        for (const o of aliveOf(game, 'cinder')) {
          if (Math.abs(o.x - e.x) <= 1 && Math.abs(o.y - e.y) <= 1) count++;
        }
        if (count > bestCount) { bestCount = count; best = e; }
      }
      if (best && bestCount >= 2) {
        useAbility(game, unit, best.x, best.y);
        onUpdate && onUpdate();
        return;
      }
    }
    if (unit.ability.id === 'volley') {
      const inRange = aliveOf(game, 'cinder').filter((e) => manhattan(unit.x, unit.y, e.x, e.y) <= unit.ability.range);
      if (inRange.length >= 2) {
        useAbility(game, unit, inRange[0].x, inRange[0].y);
        onUpdate && onUpdate();
        return;
      }
    }
    if (unit.ability.id === 'mend') {
      const hurt = aliveOf(game, TEAM_PLAYER).filter((a) => a.hp < a.maxHp * 0.6 && a.id !== unit.id &&
        manhattan(unit.x, unit.y, a.x, a.y) <= unit.ability.range);
      if (hurt.length) {
        hurt.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
        useAbility(game, unit, hurt[0].x, hurt[0].y);
        onUpdate && onUpdate();
        return;
      }
    }
    if (unit.ability.id === 'shieldwall' && unit.hp < unit.maxHp * 0.5) {
      useAbility(game, unit, unit.x, unit.y);
      onUpdate && onUpdate();
      return;
    }
  }
  // Move toward the weakest enemy, ideally into attack range.
  const target = foe;
  if (!canAttack(game, unit, target)) {
    const approach = bestApproachTile(game, unit, target.x, target.y);
    if (approach.x !== unit.x || approach.y !== unit.y) {
      unit.x = approach.x;
      unit.y = approach.y;
      unit.hasMoved = true;
      onUpdate && onUpdate();
    }
  }
  // Attack the weakest enemy in range (prefer one standing on lava-adjacent low ground is overkill; weakest first).
  const victims = aliveOf(game, 'cinder').filter((e) => canAttack(game, unit, e));
  victims.sort((a, b) => a.hp - b.hp);
  if (victims.length) {
    const res = resolveAttack(game, unit, victims[0]);
    if (res.hit) spawnHitParticles(game, victims[0].x, victims[0].y, '#f87171');
    unit.hasActed = true;
    onUpdate && onUpdate();
  }
}

export async function runAutopilot(game, onUpdate) {
  const step = 120;
  let guard = 0;
  while (!game.result && guard++ < 400) {
    const unit = currentUnit(game);
    if (!unit || !unit.alive) {
      endUnitTurn(game);
      onUpdate && onUpdate();
      continue;
    }
    if (unit.team === TEAM_PLAYER) {
      game.selectedId = unit.id;
      await delay(step);
      autopilotAct(game, unit, onUpdate);
      await delay(step);
      endUnitTurn(game);
      onUpdate && onUpdate();
    } else {
      await runEnemyPhase(game, onUpdate);
    }
    await delay(40);
  }
  const res = document.getElementById('game-result');
  if (res) res.textContent = game.result || 'timeout';
  document.title = 'EMBERFALL TACTICS — ' + (game.result || 'timeout').toUpperCase();
}
