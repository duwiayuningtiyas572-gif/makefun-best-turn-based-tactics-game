// Emberfall Tactics — Mission 3 "The Cinder Throne": the final stand.
// A lava river splits the map; two high ridges flank a black-water moat
// around the throne. Nine enemies including three brutes and four spitters.

import { makeTerrain } from '../terrain.js';

export const MISSION_3 = {
  id: 3,
  name: 'Mission 3 — The Cinder Throne',
  brief: 'Storm the throne. The river burns — cross at the ford, take the ridges, and end the horde.',
  par: 'Rout all 9 enemies to win the campaign.',
  terrain: makeTerrain('plain', [
    { id: 'lava', x0: 5, y0: 0, x1: 5, y1: 2 },
    { id: 'lava', x0: 5, y0: 6, x1: 5, y1: 8 },
    { id: 'high', x0: 8, y0: 0, x1: 9, y1: 2 },
    { id: 'high', x0: 8, y0: 6, x1: 9, y1: 8 },
    { id: 'forest', x0: 2, y0: 0, x1: 3, y1: 1 },
    { id: 'forest', x0: 2, y0: 7, x1: 3, y1: 8 },
    { id: 'water', x0: 10, y0: 3, x1: 10, y1: 5 },
    { id: 'water', x0: 11, y0: 3, x1: 11, y1: 5 },
  ]),
  enemies: [
    { kind: 'cinderfiend', x: 7, y: 4 },
    { kind: 'cinderfiend', x: 9, y: 3 },
    { kind: 'cinderfiend', x: 9, y: 5 },
    { kind: 'ashspitter', x: 10, y: 1 },
    { kind: 'ashspitter', x: 10, y: 7 },
    { kind: 'ashspitter', x: 11, y: 1 },
    { kind: 'ashspitter', x: 11, y: 7 },
    { kind: 'magmabrute', x: 10, y: 4 },
    { kind: 'magmabrute', x: 11, y: 4 },
  ],
};
