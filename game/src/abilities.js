// Emberfall Tactics — class abilities: Shieldwall, Volley, Ignite, Mend.
// Each ability has a cooldown, a target mode, and a clear visual + log effect.

import { TEAM_PLAYER } from './constants.js';
import { manhattan } from './utils.js';
import { unitAt, unitById, log } from './state.js';
import { applyDamage } from './combat.js';

export function abilityReady(unit) {
  return unit.ability && unit.ability.cdLeft <= 0 && !unit.hasActed;
}

// Tiles the ability can target from the unit's current tile.
export function abilityTilesFor(game, unit) {
  const out = new Map();
  if (!unit.ability) return out;
  const ab = unit.ability;
  if (ab.id === 'shieldwall') {
    out.set(unit.x + ',' + unit.y, 'self');
    return out;
  }
  if (ab.id === 'mend') {
    for (const u of game.units) {
      if (!u.alive || u.team !== TEAM_PLAYER) continue;
      if (manhattan(unit.x, unit.y, u.x, u.y) <= ab.range) out.set(u.x + ',' + u.y, u.id);
    }
    return out;
  }
  if (ab.id === 'volley') {
    for (const u of game.units) {
      if (!u.alive || u.team === TEAM_PLAYER) continue;
      if (manhattan(unit.x, unit.y, u.x, u.y) <= ab.range) out.set(u.x + ',' + u.y, u.id);
    }
    return out;
  }
  if (ab.id === 'ignite') {
    for (let y = 0; y < 9; y++) {
      for (let x = 0; x < 12; x++) {
        if (manhattan(unit.x, unit.y, x, y) <= ab.range) out.set(x + ',' + y, 'ground');
      }
    }
    return out;
  }
  return out;
}

export function useAbility(game, unit, tx, ty) {
  const ab = unit.ability;
  if (!ab || ab.cdLeft > 0 || unit.hasActed) return false;
  ab.cdLeft = ab.cooldown;
  unit.hasActed = true;

  if (ab.id === 'shieldwall') {
    unit.shielded = true;
    for (const u of game.units) {
      if (u.alive && u.team === TEAM_PLAYER && manhattan(unit.x, unit.y, u.x, u.y) === 1) {
        u.shielded = true;
      }
    }
    log(game, unit.name + ' raises SHIELDWALL — braced, allies beside gain cover.');
    game.floats.push({ x: unit.x, y: unit.y, text: 'SHIELDWALL', color: '#facc15', life: 1.2 });
    return true;
  }

  if (ab.id === 'mend') {
    const target = unitAt(game, tx, ty);
    if (!target || target.team !== TEAM_PLAYER) return false;
    const healed = Math.min(target.maxHp - target.hp, 12);
    target.hp += healed;
    target.burning = 0;
    log(game, unit.name + ' casts MEND on ' + target.name + ' — +' + healed + ' HP, burn cleansed.');
    game.floats.push({ x: target.x, y: target.y, text: '+' + healed, color: '#4ade80', life: 1.2 });
    spawnHealParticles(game, target);
    return true;
  }

  if (ab.id === 'volley') {
    const inRange = game.units.filter((u) => u.alive && u.team !== TEAM_PLAYER &&
      manhattan(unit.x, unit.y, u.x, u.y) <= ab.range);
    inRange.sort((a, b) => a.hp - b.hp);
    const hits = inRange.slice(0, 3);
    if (!hits.length) return false;
    for (const t of hits) {
      applyDamage(game, t, 6, 'player');
      spawnHitParticles(game, t.x, t.y, '#38bdf8');
    }
    log(game, unit.name + ' looses VOLLEY — ' + hits.map((t) => t.name + ' (6)').join(', ') + '.');
    return true;
  }

  if (ab.id === 'ignite') {
    const burned = [];
    for (let y = ty - 1; y <= ty + 1; y++) {
      for (let x = tx - 1; x <= tx + 1; x++) {
        if (x < 0 || y < 0 || x > 11 || y > 8) continue;
        game.burnTiles.push({ x, y, turns: 2 });
        spawnHitParticles(game, x, y, '#fb923c');
        const t = unitAt(game, x, y);
        if (t && t.team !== TEAM_PLAYER) {
          applyDamage(game, t, 8, 'player');
          t.burning = 4;
          burned.push(t.name);
        }
      }
    }
    log(game, unit.name + ' casts IGNITE — the ground burns' +
      (burned.length ? ': ' + burned.join(', ') + ' take 8 and burn.' : ' — no enemy caught.'));
    game.shake = Math.max(game.shake, 6);
    return true;
  }
  return false;
}

export function spawnHitParticles(game, x, y, color) {
  for (let i = 0; i < 14; i++) {
    game.particles.push({
      x: (x + 0.5) * 64, y: (y + 0.5) * 64,
      vx: (game.rng() - 0.5) * 220, vy: (game.rng() - 0.5) * 220 - 40,
      life: 0.5 + game.rng() * 0.4, maxLife: 0.9, size: 2 + game.rng() * 4, color,
    });
  }
}

export function spawnHealParticles(game, target) {
  for (let i = 0; i < 12; i++) {
    game.particles.push({
      x: (target.x + 0.5) * 64 + (game.rng() - 0.5) * 40,
      y: (target.y + 0.5) * 64 + (game.rng() - 0.5) * 40,
      vx: (game.rng() - 0.5) * 30, vy: -40 - game.rng() * 40,
      life: 0.7 + game.rng() * 0.4, maxLife: 1.1, size: 2 + game.rng() * 3, color: '#4ade80',
    });
  }
}

export function tickCooldowns(game) {
  for (const u of game.units) {
    if (u.ability && u.ability.cdLeft > 0) u.ability.cdLeft--;
    if (u.shielded) u.shielded = false;
  }
}
