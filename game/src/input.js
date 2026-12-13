// Emberfall Tactics — input: mouse clicks on the board and keyboard play.
// Click a Warden to select, click a blue tile to move, click a red tile to
// attack, press A for the class ability. Arrows move the cursor, Enter
// confirms, Esc cancels, Tab cycles Wardens, Space ends the turn.

import { TILE } from './constants.js';
import { unitAt, selectedUnit, currentUnit, log } from './state.js';
import { reachableTiles } from './pathfind.js';
import { attackTilesFor, canAttack, resolveAttack } from './combat.js';
import { abilityTilesFor, abilityReady, useAbility, spawnHitParticles } from './abilities.js';
import { sfx } from './audio.js';

export function refreshOverlays(game) {
  const u = selectedUnit(game);
  game.moveTiles = new Map();
  game.attackTiles = new Map();
  game.abilityTiles = new Map();
  if (!u || !u.alive || game.phase !== 'player') return;
  if (u.turnTaken) return;
  if (!u.hasMoved) game.moveTiles = reachableTiles(game, u);
  if (!u.hasActed) {
    game.attackTiles = attackTilesFor(game, u);
    if (game.abilityMode) game.abilityTiles = abilityTilesFor(game, u);
  }
}

function tryMove(game, u, x, y) {
  if (u.turnTaken) { log(game, u.name + ' already used its turn.'); return false; }
  if (u.hasMoved) { log(game, u.name + ' already moved this turn.'); return false; }
  const tiles = reachableTiles(game, u);
  if (!tiles.has(x + ',' + y)) return false;
  u.x = x;
  u.y = y;
  u.hasMoved = true;
  game.cursor = { x, y };
  sfx('move', game.muted);
  refreshOverlays(game);
  return true;
}

function tryAttack(game, u, target) {
  if (u.turnTaken) { log(game, u.name + ' already used its turn.'); return false; }
  if (u.hasActed) { log(game, u.name + ' already acted this turn.'); return false; }
  if (!canAttack(game, u, target)) return false;
  const res = resolveAttack(game, u, target);
  sfx(res.hit ? 'hit' : 'miss', game.muted);
  if (res.hit) spawnHitParticles(game, target.x, target.y, '#f87171');
  u.hasActed = true;
  refreshOverlays(game);
  return true;
}

export function clickTile(game, x, y, onUpdate) {
  if (game.phase !== 'player' || game.result) return;
  const u = selectedUnit(game);
  const clicked = unitAt(game, x, y);
  game.cursor = { x, y };

  // Ability targeting mode first.
  if (game.abilityMode && u && abilityReady(u)) {
    const tiles = abilityTilesFor(game, u);
    if (tiles.has(x + ',' + y)) {
      const ok = useAbility(game, u, x, y);
      if (ok) {
        sfx(u.ability.id === 'mend' ? 'heal' : 'ability', game.muted);
        game.abilityMode = null;
        refreshOverlays(game);
        onUpdate && onUpdate();
        afterAction(game, u, onUpdate);
        return;
      }
    }
    game.abilityMode = null;
    refreshOverlays(game);
    onUpdate && onUpdate();
    return;
  }

  // Click an enemy in attack range: attack it.
  if (clicked && u && clicked.team !== u.team && u.hasActed === false) {
    if (tryAttack(game, u, clicked)) {
      onUpdate && onUpdate();
      afterAction(game, u, onUpdate);
      return;
    }
  }
  // Click a friendly unit: select it (if it is the current unit's turn, any ally may be inspected).
  if (clicked && clicked.team === 'ember') {
    game.selectedId = clicked.id;
    game.cursor = { x: clicked.x, y: clicked.y };
    sfx('select', game.muted);
    refreshOverlays(game);
    onUpdate && onUpdate();
    return;
  }
  // Click a reachable tile: move.
  if (u && tryMove(game, u, x, y)) {
    onUpdate && onUpdate();
    return;
  }
  refreshOverlays(game);
  onUpdate && onUpdate();
}

function afterAction(game, unit, onUpdate) {
  // After acting, that unit's turn is spent; move to the next unit in order.
  if (game._advanceTurn) game._advanceTurn(unit);
  onUpdate && onUpdate();
}

export function armAbility(game, u, onUpdate) {
  if (!u || u.turnTaken || !abilityReady(u)) return;
  game.abilityMode = u.ability.id;
  refreshOverlays(game);
  sfx('select', game.muted);
  onUpdate && onUpdate();
}

export function handleKey(game, e, hooks) {
  // hooks: { onUpdate, endTurn, nextUnit, toggleHelp, toggleMute, restart }
  const k = e.key;
  if (k === 'h' || k === 'H') { hooks.toggleHelp(); return; }
  if (k === 'm' || k === 'M') { hooks.toggleMute(); return; }
  if (game.phase !== 'player' || game.result) {
    if (k === 'r' || k === 'R') hooks.restart();
    return;
  }
  const u = selectedUnit(game);
  if (k === 'ArrowUp' || k === 'w' || k === 'W') game.cursor.y = Math.max(0, game.cursor.y - 1);
  else if (k === 'ArrowDown' || k === 's' || k === 'S') game.cursor.y = Math.min(8, game.cursor.y + 1);
  else if (k === 'ArrowLeft' || k === 'a' || k === 'A') game.cursor.x = Math.max(0, game.cursor.x - 1);
  else if (k === 'ArrowRight' || k === 'd' || k === 'D') game.cursor.x = Math.min(11, game.cursor.x + 1);
  else if (k === 'q' || k === 'Q') { if (u) armAbility(game, u, hooks.onUpdate); return; }
  else if (k === 'Tab') { e.preventDefault(); hooks.nextUnit(); return; }
  else if (k === ' ' || k === 'Enter') {
    e.preventDefault();
    if (k === ' ') { hooks.endTurn(); return; }
    clickTile(game, game.cursor.x, game.cursor.y, hooks.onUpdate);
    return;
  }
  else if (k === 'Escape') {
    game.abilityMode = null;
    refreshOverlays(game);
  }
  else if (k === 'r' || k === 'R') { hooks.restart(); return; }
  else return;
  game.hover = { x: game.cursor.x, y: game.cursor.y };
  refreshOverlays(game);
  hooks.onUpdate();
}

export function boardPosFromEvent(e, canvas) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = Math.floor(((e.clientX - rect.left) * scaleX) / TILE);
  const y = Math.floor(((e.clientY - rect.top) * scaleY) / TILE);
  return { x: Math.max(0, Math.min(11, x)), y: Math.max(0, Math.min(8, y)) };
}
