// Emberfall Tactics — shared constants: board size, tile size, teams, terrain ids.
// Original game, built fresh for make.fun's "Make the best turn-based tactics game".

export const COLS = 12;
export const ROWS = 9;
export const TILE = 64;
export const BOARD_W = COLS * TILE; // 768
export const BOARD_H = ROWS * TILE; // 576

export const TEAM_PLAYER = 'ember';
export const TEAM_ENEMY = 'cinder';

// Terrain ids. Cost is the movement cost to enter; Infinity blocks movement.
export const TERRAIN = {
  plain: { id: 'plain', name: 'Ash Plain', cost: 1, defense: 0, label: 'Open ground. No bonus.' },
  forest: { id: 'forest', name: 'Emberwood', cost: 2, defense: 2, label: 'Cover: +2 defense for the unit standing here.' },
  high: { id: 'high', name: 'High Ground', cost: 2, defense: 0, label: 'High ground: +25% damage when attacking from here.' },
  lava: { id: 'lava', name: 'Lava Flow', cost: 1, defense: 0, hazard: 4, label: 'Hazard: 4 damage at the end of the turn.' },
  water: { id: 'water', name: 'Black Water', cost: Infinity, defense: 0, label: 'Impassable. Blocks movement and sight lines.' },
};

// Combat tuning.
export const BASE_HIT = 85; // percent
export const FOREST_HIT_PENALTY = 15; // shooting a unit in forest
export const HIGH_GROUND_DAMAGE_BONUS = 0.25;
export const FLANK_DAMAGE_BONUS = 0.15;
export const MIN_HIT = 35;
export const MAX_HIT = 98;
export const CRIT_CHANCE = 10; // percent, crit deals double
export const LAVA_DAMAGE = 4;

export const COLORS = {
  player: '#ffb347',
  playerDark: '#c47b1e',
  enemy: '#e5484d',
  enemyDark: '#8f1d22',
  move: 'rgba(56, 189, 248, 0.45)',
  moveEdge: '#38bdf8',
  attack: 'rgba(239, 68, 68, 0.5)',
  attackEdge: '#ef4444',
  ability: 'rgba(168, 85, 247, 0.5)',
  abilityEdge: '#a855f7',
  cursor: '#ffffff',
  selected: '#ffd166',
  grid: 'rgba(255, 255, 255, 0.10)',
  panel: '#1a1210',
  panelEdge: '#3d2b22',
  text: '#f5ede3',
  muted: '#b8a894',
  accent: '#ff7a1a',
};
