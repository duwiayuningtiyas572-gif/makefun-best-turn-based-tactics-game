// Emberfall Tactics — the in-game How to Play panel: goal, controls, terrain,
// and the high-ground / flanking rules, written as plain data for the modal.

export const HOW_TO_PLAY = {
  title: 'How to Play — Emberfall Tactics',
  sections: [
    {
      heading: 'Goal',
      body: 'Rout every Cinderfiend on the map. If all six Emberwardens fall, the mission is lost. Win all three missions to take the Cinder Throne.',
    },
    {
      heading: 'Your turn',
      body: 'Units act in speed order — watch the turn order bar. On your turn a Warden can move once and take one action (attack or ability). Press Space or End Turn when the whole squad is done.',
    },
    {
      heading: 'Mouse',
      body: 'Click a Warden to select it. Blue tiles are where it can move, red tiles are enemies it can hit. Click a blue tile to move, a red tile to attack. Hover an enemy to preview damage and hit chance before you commit.',
    },
    {
      heading: 'Keyboard',
      body: 'WASD / Arrow keys — move the cursor. Enter — confirm (select / move / attack). Q — arm the selected Warden\u2019s ability. Tab — next Warden. Space — end turn. Esc — cancel. H — this panel. M — mute. R — restart mission.',
    },
    {
      heading: 'High ground & flanking',
      body: 'Attacking from high ground (▲) deals +25% damage. Attacking a foe with an ally on its far side is a flank: +15% damage and +10% hit. Forest gives +2 defense and −15% to be hit. Lava burns for 4 at the end of a turn. Water blocks movement and shots.',
    },
    {
      heading: 'Abilities',
      body: 'Vanguard — Shieldwall: brace for +4 defense. Ranger — Volley: hit up to 3 enemies in range. Embermage — Ignite: set a 3×3 patch ablaze. Cleric — Mend: heal an ally for 12 and clear burn. Each has a cooldown.',
    },
  ],
};

export function howToPlayHtml() {
  return '<h2>' + HOW_TO_PLAY.title + '</h2>' +
    HOW_TO_PLAY.sections.map((s) => '<h3>' + s.heading + '</h3><p>' + s.body + '</p>').join('') +
    '<p class="muted">Tip: take the ridge first. A Ranger on high ground with a flanked target rarely misses.</p>';
}
