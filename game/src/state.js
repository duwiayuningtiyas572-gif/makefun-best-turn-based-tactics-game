// Emberfall Tactics — game state: creating a mission, the turn order, and the
// small queries every other module uses (unit at a tile, alive lists, phase).

import { COLS, ROWS, TEAM_PLAYER, TEAM_ENEMY } from './constants.js';
import { mulberry32 } from './utils.js';
import { makeUnit, playerSquad } from './units.js';
import { missionById } from './maps/index.js';

export function createGame(missionId, seed) {
  const mission = missionById(missionId);
  const rng = mulberry32(seed || 20261213);
  const units = [];
  playerSquad().forEach((s, i) => {
    const u = makeUnit('p' + (i + 1), s.kind, TEAM_PLAYER, s.x, s.y);
    u.name = s.name;
    units.push(u);
  });
  mission.enemies.forEach((e, i) => {
    units.push(makeUnit('e' + (i + 1), e.kind, TEAM_ENEMY, e.x, e.y));
  });
  const game = {
    mission,
    missionId: mission.id,
    terrain: mission.terrain,
    units,
    rng,
    round: 1,
    order: [],
    orderIndex: 0,
    phase: 'player', // 'player' | 'enemy' | 'victory' | 'defeat'
    selectedId: null,
    cursor: { x: 1, y: 4 },
    hover: null,
    moveTiles: new Map(),
    attackTiles: new Map(),
    abilityTiles: new Map(),
    abilityMode: null, // ability id being targeted, or null
    log: [],
    particles: [],
    floats: [], // floating damage numbers {x,y,text,color,life}
    shake: 0,
    kills: 0,
    damageDealt: 0,
    startedAt: Date.now(),
    result: null, // 'victory' | 'defeat' once the mission ends
    autoplay: false,
    shotMode: 0,
    muted: false,
    burnTiles: [], // {x,y,turns} ignited ground
    overwatchShots: 0,
  };
  rebuildOrder(game);
  log(game, mission.name + ' — ' + mission.brief);
  log(game, mission.par);
  return game;
}

export function rebuildOrder(game) {
  const alive = game.units.filter((u) => u.alive);
  alive.sort((a, b) => b.speed - a.speed || (a.team === TEAM_PLAYER ? -1 : 1));
  game.order = alive.map((u) => u.id);
  game.orderIndex = 0;
}

export function unitById(game, id) {
  return game.units.find((u) => u.id === id) || null;
}

export function unitAt(game, x, y) {
  return game.units.find((u) => u.alive && u.x === x && u.y === y) || null;
}

export function aliveOf(game, team) {
  return game.units.filter((u) => u.alive && u.team === team);
}

export function currentUnit(game) {
  return unitById(game, game.order[game.orderIndex]) || null;
}

export function selectedUnit(game) {
  return game.selectedId ? unitById(game, game.selectedId) : null;
}

export function log(game, text) {
  game.log.push(text);
  if (game.log.length > 60) game.log.shift();
}

export function isOver(game) {
  return game.phase === 'victory' || game.phase === 'defeat';
}

export function checkEnd(game) {
  if (game.phase === 'victory' || game.phase === 'defeat') return;
  if (aliveOf(game, TEAM_ENEMY).length === 0) {
    game.phase = 'victory';
    game.result = 'victory';
    log(game, 'VICTORY — the horde is broken. The Emberwardens hold the field.');
  } else if (aliveOf(game, TEAM_PLAYER).length === 0) {
    game.phase = 'defeat';
    game.result = 'defeat';
    log(game, 'DEFEAT — the last Warden has fallen. The embers fade...');
  }
  if (game.result) {
    document.title = 'EMBERFALL TACTICS — ' + game.result.toUpperCase();
    const el = document.getElementById('game-result');
    if (el) el.textContent = game.result;
  }
}
