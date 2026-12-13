// Emberfall Tactics — Mission 2 "Emberwood Ambush": forest-heavy map.
// The Emberwood gives cover (+2 defense, −15% to be hit). A high ridge runs
// along the top; lava pools guard the bottom lane. Eight enemies, two brutes.

import { makeTerrain } from '../terrain.js';

export const MISSION_2 = {
  id: 2,
  name: 'Mission 2 — Emberwood Ambush',
  brief: 'The fiends nest in the Emberwood. Use the trees for cover and the ridge for killing blows.',
  par: 'Rout all 8 enemies.',
  terrain: makeTerrain('forest', [
    { id: 'plain', x0: 0, y0: 0, x1: 2, y1: 8 },
    { id: 'plain', x0: 5, y0: 3, x1: 6, y1: 5 },
    { id: 'high', x0: 7, y0: 0, x1: 10, y1: 1 },
    { id: 'high', x0: 3, y0: 7, x1: 4, y1: 8 },
    { id: 'lava', x0: 5, y0: 8, x1: 7, y1: 8 },
    { id: 'lava', x0: 10, y0: 4, x1: 10, y1: 5 },
    { id: 'water', x0: 8, y0: 4, x1: 8, y1: 5 },
  ]),
  enemies: [
    { kind: 'cinderfiend', x: 7, y: 3 },
    { kind: 'cinderfiend', x: 8, y: 6 },
    { kind: 'cinderfiend', x: 9, y: 2 },
    { kind: 'ashspitter', x: 10, y: 0 },
    { kind: 'ashspitter', x: 11, y: 5 },
    { kind: 'ashspitter', x: 9, y: 7 },
    { kind: 'magmabrute', x: 10, y: 4 },
    { kind: 'magmabrute', x: 11, y: 8 },
  ],
};
