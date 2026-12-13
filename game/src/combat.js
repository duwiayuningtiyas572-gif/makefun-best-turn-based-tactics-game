// Emberfall Tactics — combat: hit chance, damage, high ground, flanking,
// cover, crits, and the damage preview shown before an attack is confirmed.

import {
  BASE_HIT, FOREST_HIT_PENALTY, HIGH_GROUND_DAMAGE_BONUS, FLANK_DAMAGE_BONUS,
  MIN_HIT, MAX_HIT, CRIT_CHANCE, TEAM_PLAYER,
} from './constants.js';
import { clamp, formatDamage, manhattan, rollPercent } from './utils.js';
import { terrainAt, lineBlocked } from './terrain.js';
import { unitAt, log } from './state.js';

export function isFlanking(game, attacker, target) {
  // Flanking: an ally stands on the opposite side of the target from the attacker.
  const dx = Math.sign(target.x - attacker.x);
  const dy = Math.sign(target.y - attacker.y);
  const behind = unitAt(game, target.x + dx, target.y + dy);
  return !!behind && behind.team === attacker.team && behind.id !== attacker.id;
}

export function hitChance(game, attacker, target) {
  let chance = BASE_HIT;
  const targetTerrain = terrainAt(game.terrain, target.x, target.y);
  if (targetTerrain.id === 'forest') chance -= FOREST_HIT_PENALTY;
  const attackerTerrain = terrainAt(game.terrain, attacker.x, attacker.y);
  if (attackerTerrain.id === 'high') chance += 10;
  if (isFlanking(game, attacker, target)) chance += 10;
  return clamp(chance, MIN_HIT, MAX_HIT);
}

export function damageOf(game, attacker, target) {
  let dmg = attacker.damage;
  const attackerTerrain = terrainAt(game.terrain, attacker.x, attacker.y);
  if (attackerTerrain.id === 'high') dmg *= 1 + HIGH_GROUND_DAMAGE_BONUS;
  if (isFlanking(game, attacker, target)) dmg *= 1 + FLANK_DAMAGE_BONUS;
  dmg -= target.defense;
  if (target.shielded) dmg -= 4;
  return formatDamage(dmg);
}

// Full preview for the HUD: damage, hit chance, and why a shot might miss.
export function previewAttack(game, attacker, target) {
  const chance = hitChance(game, attacker, target);
  const dmg = damageOf(game, attacker, target);
  const reasons = [];
  const targetTerrain = terrainAt(game.terrain, target.x, target.y);
  if (targetTerrain.id === 'forest') reasons.push('Forest cover −15% hit');
  if (terrainAt(game.terrain, attacker.x, attacker.y).id === 'high') reasons.push('High ground +25% dmg');
  if (isFlanking(game, attacker, target)) reasons.push('Flanking +15% dmg');
  if (target.shielded) reasons.push('Shieldwall −4 dmg');
  return { chance, damage: dmg, reasons, critChance: CRIT_CHANCE };
}

export function canAttack(game, attacker, target) {
  if (!attacker.alive || !target.alive) return false;
  if (attacker.team === target.team) return false;
  const d = manhattan(attacker.x, attacker.y, target.x, target.y);
  if (d > attacker.range || d < 1) return false;
  if (attacker.range > 1 && lineBlocked(game.terrain, attacker.x, attacker.y, target.x, target.y)) return false;
  return true;
}

export function attackTilesFor(game, unit) {
  const out = new Map();
  for (const t of game.units) {
    if (!t.alive || t.team === unit.team) continue;
    if (canAttack(game, unit, t)) out.set(t.x + ',' + t.y, t.id);
  }
  return out;
}

export function applyDamage(game, target, raw, sourceName) {
  const dmg = Math.max(1, Math.round(raw));
  target.hp -= dmg;
  game.damageDealt += dmg;
  game.floats.push({ x: target.x, y: target.y, text: '-' + dmg, color: '#ff6b6b', life: 1 });
  game.shake = Math.max(game.shake, 4);
  if (target.hp <= 0) {
    target.hp = 0;
    target.alive = false;
    game.kills += sourceName === 'player' ? 1 : 0;
    log(game, target.name + ' falls!');
  }
  return dmg;
}

// Resolve one attack: roll hit, crit, apply damage, and explain a miss in the log.
export function resolveAttack(game, attacker, target) {
  const preview = previewAttack(game, attacker, target);
  const roll = game.rng() * 100;
  if (roll >= preview.chance) {
    const why = terrainAt(game.terrain, target.x, target.y).id === 'forest'
      ? ' — the shot vanishes into the Emberwood cover.'
      : ' — the blow glances off armour.';
    log(game, attacker.name + ' attacks ' + target.name + '... MISS (' + Math.round(roll) + '% roll vs ' + preview.chance + '% hit)' + why);
    game.floats.push({ x: target.x, y: target.y, text: 'MISS', color: '#cbd5e1', life: 1 });
    return { hit: false, damage: 0, preview };
  }
  let dmg = preview.damage;
  let crit = false;
  if (rollPercent(game.rng, CRIT_CHANCE)) {
    dmg *= 2;
    crit = true;
  }
  const dealt = applyDamage(game, target, dmg, attacker.team === TEAM_PLAYER ? 'player' : 'enemy');
  log(game, attacker.name + ' hits ' + target.name + ' for ' + dealt + (crit ? ' CRITICAL!' : '') +
    (preview.reasons.length ? ' [' + preview.reasons.join('; ') + ']' : ''));
  return { hit: true, damage: dealt, crit, preview };
}
