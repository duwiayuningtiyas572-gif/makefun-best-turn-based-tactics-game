// Emberfall Tactics — mission registry: the three-map campaign in order.

import { MISSION_1 } from './mission1.js';
import { MISSION_2 } from './mission2.js';
import { MISSION_3 } from './mission3.js';

export const MISSIONS = [MISSION_1, MISSION_2, MISSION_3];

export function missionById(id) {
  return MISSIONS.find((m) => m.id === id) || MISSION_1;
}
