// Emberfall Tactics — screenshot staging (?shot=1..4).
// Each shot sets up a distinct, deterministic board state so the four
// screenshots show different registers of the game: mid-battle with overlays,
// an ability moment, a different map, and the victory screen.

import { unitById, aliveOf, log } from './state.js';
import { reachableTiles } from './pathfind.js';
import { attackTilesFor } from './combat.js';
import { abilityTilesFor } from './abilities.js';
import { createGame } from './state.js';

function select(game, id) {
  game.selectedId = id;
  const u = unitById(game, id);
  if (u) game.cursor = { x: u.x, y: u.y };
}

function showOverlays(game) {
  const u = unitById(game, game.selectedId);
  if (!u) return;
  game.moveTiles = reachableTiles(game, u);
  game.attackTiles = attackTilesFor(game, u);
}

function fillLog(game, lines) {
  game.log = [];
  for (const l of lines) log(game, l);
}

// Shot 1 — mid-battle on Mission 1: Ranger selected, move + attack overlays,
// damage preview on a Cinderfiend, full turn order bar, round 2.
export function stageShot1(game) {
  const kess = unitById(game, 'p3');
  kess.x = 6; kess.y = 3;
  const sova = unitById(game, 'p5');
  sova.x = 4; sova.y = 4;
  const bram = unitById(game, 'p1');
  bram.x = 6; bram.y = 5; bram.hp = 26;
  const e1 = unitById(game, 'e1');
  e1.x = 9; e1.y = 3; e1.hp = 9;
  const e2 = unitById(game, 'e2');
  e2.x = 10; e2.y = 4; e2.hp = 16;
  const e6 = unitById(game, 'e6');
  e6.hp = 30;
  game.round = 2;
  select(game, 'p3');
  game.hover = { x: 9, y: 3 };
  game.cursor = { x: 9, y: 3 };
  showOverlays(game);
  fillLog(game, [
    'Mission 1 — The Ashen Ford — Cross the ford and rout the Cinderfiends. Hold the ridge: attacks from high ground hit 25% harder.',
    'Rout all 6 enemies.',
    '— Round 2 —',
    "Bram hits Cinderfiend for 9 [High ground +25% dmg]",
    'Cinderfiend attacks Bram... MISS (91% roll vs 85% hit) — the blow glances off armour.',
    'Kess moves to the ford edge. Range 4 — Cinderfiend in sight.',
    'Sova holds the lava line. Ignite ready.',
  ]);
}

// Shot 2 — ability moment: Embermage Ignite on Mission 1, AoE tiles lit,
// fire particles frozen mid-burst, two fiends burning.
export function stageShot2(game) {
  const sova = unitById(game, 'p5');
  sova.x = 6; sova.y = 4;
  const e1 = unitById(game, 'e1');
  e1.x = 8; e1.y = 3; e1.hp = 8; e1.burning = 4;
  const e2 = unitById(game, 'e2');
  e2.x = 9; e2.y = 4; e2.hp = 8; e2.burning = 4;
  const e3 = unitById(game, 'e3');
  e3.x = 8; e3.y = 5; e3.hp = 16;
  game.burnTiles = [];
  for (let y = 3; y <= 5; y++) {
    for (let x = 7; x <= 9; x++) game.burnTiles.push({ x, y, turns: 2 });
  }
  for (let i = 0; i < 26; i++) {
    game.particles.push({
      x: 8.5 * 64 + (game.rng() - 0.5) * 160,
      y: 4.5 * 64 + (game.rng() - 0.5) * 120,
      vx: (game.rng() - 0.5) * 60, vy: -30 - game.rng() * 50,
      life: 1.4, maxLife: 1.4, size: 3 + game.rng() * 4,
      color: i % 3 === 0 ? '#fde68a' : i % 3 === 1 ? '#fb923c' : '#f97316',
    });
  }
  game.round = 2;
  select(game, 'p5');
  game.abilityMode = 'ignite';
  game.abilityTiles = abilityTilesFor(game, sova);
  game.cursor = { x: 8, y: 4 };
  game.hover = { x: 8, y: 4 };
  fillLog(game, [
    'Mission 1 — The Ashen Ford — Cross the ford and rout the Cinderfiends.',
    '— Round 2 —',
    'Kess looses VOLLEY — Cinderfiend (6), Ashspitter (6).',
    'Sova casts IGNITE — the ground burns: Cinderfiend, Cinderfiend take 8 and burn.',
    'Cinderfiend burns for 4.',
    'The 3x3 blaze blocks the ford. The horde must walk through fire.',
  ]);
}

// Shot 3 — Mission 2 map: forest + high ridge, Vanguard selected with overlays.
export function stageShot3() {
  const game = createGame(2, 777);
  const bram = unitById(game, 'p1');
  bram.x = 4; bram.y = 4; bram.hp = 30;
  const oda = unitById(game, 'p2');
  oda.x = 3; oda.y = 6;
  const kess = unitById(game, 'p3');
  kess.x = 5; kess.y = 3;
  game.round = 1;
  select(game, 'p1');
  game.hover = { x: 7, y: 3 };
  game.cursor = { x: 7, y: 3 };
  showOverlays(game);
  fillLog(game, [
    'Mission 2 — Emberwood Ambush — The fiends nest in the Emberwood. Use the trees for cover and the ridge for killing blows.',
    'Rout all 8 enemies.',
    'Bram takes the forest edge — cover +2 defense.',
    'Ashspitter holds the ridge. High ground watches the wood.',
    'Kess sights a Cinderfiend through the trees — forest cover −15% hit.',
  ]);
  return game;
}

// Shot 4 — victory screen on Mission 3: last fiend down, log full, Wardens hurt.
export function stageShot4() {
  const game = createGame(3, 4242);
  for (const e of aliveOf(game, 'cinder')) {
    e.alive = false;
    e.hp = 0;
  }
  const bram = unitById(game, 'p1');
  bram.hp = 9;
  const kess = unitById(game, 'p3');
  kess.hp = 12;
  const mira = unitById(game, 'p6');
  mira.hp = 7;
  game.round = 5;
  game.kills = 9;
  game.damageDealt = 214;
  game.phase = 'victory';
  game.result = 'victory';
  select(game, 'p1');
  game.cursor = { x: 10, y: 4 };
  fillLog(game, [
    'Mission 3 — The Cinder Throne — Storm the throne. The river burns.',
    '— Round 5 —',
    'Sova casts IGNITE — the ground burns: Magma Brute, Ashspitter take 8 and burn.',
    'Magma Brute burns for 4.',
    'Bram hits Magma Brute for 14 CRITICAL! [High ground +25% dmg]',
    'Magma Brute falls!',
    'Ashspitter falls!',
    'VICTORY — the horde is broken. The Emberwardens hold the field.',
  ]);
  document.title = 'EMBERFALL TACTICS — VICTORY';
  const res = document.getElementById('game-result');
  if (res) res.textContent = 'victory';
  return game;
}

// Apply ?shot=N to a fresh Mission 1 game. Returns the game to use.
export function applyShot(game, n) {
  if (n === 1) { stageShot1(game); return game; }
  if (n === 2) { stageShot2(game); return game; }
  if (n === 3) return stageShot3();
  if (n === 4) return stageShot4();
  return game;
}
