// Emberfall Tactics — unit definitions: the four Emberwarden classes and the
// three Cinderfiend enemy types. Each unit carries stats, a class ability and a
// one-letter glyph drawn on the board. All names and art are original.

export const CLASSES = {
  vanguard: {
    id: 'vanguard', name: 'Vanguard', glyph: 'V', color: '#f59e0b',
    hp: 34, move: 4, range: 1, damage: 9, defense: 2, speed: 5,
    ability: {
      id: 'shieldwall', name: 'Shieldwall', cooldown: 3, range: 0,
      text: 'Brace: +4 defense until your next turn. Allies adjacent gain +1 defense.',
    },
  },
  ranger: {
    id: 'ranger', name: 'Ranger', glyph: 'R', color: '#38bdf8',
    hp: 24, move: 5, range: 4, damage: 8, defense: 0, speed: 7,
    ability: {
      id: 'volley', name: 'Volley', cooldown: 3, range: 4,
      text: 'Loose a volley at up to 3 enemies in range. Each takes 6 damage.',
    },
  },
  embermage: {
    id: 'embermage', name: 'Embermage', glyph: 'M', color: '#f97316',
    hp: 20, move: 4, range: 3, damage: 11, defense: 0, speed: 6,
    ability: {
      id: 'ignite', name: 'Ignite', cooldown: 4, range: 3,
      text: 'Set a 3x3 patch of ground ablaze: 8 damage now, 4 burn damage next turn.',
    },
  },
  cleric: {
    id: 'cleric', name: 'Cleric', glyph: 'C', color: '#4ade80',
    hp: 22, move: 4, range: 3, damage: 6, defense: 1, speed: 6,
    ability: {
      id: 'mend', name: 'Mend', cooldown: 2, range: 3,
      text: 'Heal an ally in range for 12 HP. Also clears burn.',
    },
  },
};

export const ENEMY_TYPES = {
  cinderfiend: {
    id: 'cinderfiend', name: 'Cinderfiend', glyph: 'F', color: '#e5484d',
    hp: 16, move: 4, range: 1, damage: 7, defense: 0, speed: 6,
    text: 'Fast ember-husk. Closes in and claws the weakest Warden.',
  },
  ashspitter: {
    id: 'ashspitter', name: 'Ashspitter', glyph: 'S', color: '#c084fc',
    hp: 13, move: 3, range: 4, damage: 6, defense: 0, speed: 5,
    text: 'Spits burning ash from range. Prefers high ground.',
  },
  magmabrute: {
    id: 'magmabrute', name: 'Magma Brute', glyph: 'B', color: '#ea580c',
    hp: 38, move: 3, range: 1, damage: 11, defense: 1, speed: 3,
    text: 'Slow living rock. Hits hard and soaks damage.',
  },
};

export function makeUnit(id, kind, team, x, y) {
  const def = team === 'ember' ? CLASSES[kind] : ENEMY_TYPES[kind];
  return {
    id, kind, team, x, y,
    name: def.name,
    glyph: def.glyph,
    color: def.color,
    hp: def.hp, maxHp: def.hp,
    move: def.move, range: def.range, damage: def.damage,
    defense: def.defense, speed: def.speed,
    ability: team === 'ember' ? { ...def.ability, cdLeft: 0 } : null,
    hasMoved: false, hasActed: false, turnTaken: false,
    shielded: false, burning: 0, overwatch: false,
    alive: true,
  };
}

// The six Emberwardens who start every mission.
export function playerSquad() {
  return [
    { kind: 'vanguard', name: 'Bram', x: 1, y: 2 },
    { kind: 'vanguard', name: 'Oda', x: 1, y: 6 },
    { kind: 'ranger', name: 'Kess', x: 0, y: 3 },
    { kind: 'ranger', name: 'Ilya', x: 0, y: 5 },
    { kind: 'embermage', name: 'Sova', x: 1, y: 4 },
    { kind: 'cleric', name: 'Mira', x: 0, y: 4 },
  ];
}
