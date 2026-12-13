// Emberfall Tactics — Mission 1 "The Ashen Ford": the first crossing.
// Open plain with a forest pocket on the left, a high ridge on the right,
// and a lava scar down the middle. Six Cinderfiends guard the ford.

import { makeTerrain } from '../terrain.js';

export const MISSION_1 = {
  id: 1,
  name: 'Mission 1 — The Ashen Ford',
  brief: 'Cross the ford and rout the Cinderfiends. Hold the ridge: attacks from high ground hit 25% harder.',
  par: 'Rout all 6 enemies.',
  terrain: makeTerrain('plain', [
    { id: 'forest', x0: 2, y0: 1, x1: 3, y1: 2 },
    { id: 'forest', x0: 2, y0: 6, x1: 3, y1: 7 },
    { id: 'high', x0: 8, y0: 1, x1: 9, y1: 7 },
    { id: 'lava', x0: 5, y0: 3, x1: 5, y1: 5 },
    { id: 'water', x0: 6, y0: 0, x1: 6, y1: 1 },
    { id: 'water', x0: 6, y0: 7, x1: 6, y1: 8 },
  ]),
  enemies: [
    { kind: 'cinderfiend', x: 9, y: 2 },
    { kind: 'cinderfiend', x: 10, y: 4 },
    { kind: 'cinderfiend', x: 9, y: 6 },
    { kind: 'ashspitter', x: 10, y: 1 },
    { kind: 'ashspitter', x: 10, y: 7 },
    { kind: 'magmabrute', x: 11, y: 4 },
  ],
};
