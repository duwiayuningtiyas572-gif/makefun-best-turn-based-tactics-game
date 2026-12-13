// Emberfall Tactics — HUD: turn order bar, selected-unit card, damage preview,
// battle log, ability buttons, and the victory / defeat overlays.

import { TEAM_PLAYER, COLORS } from './constants.js';
import { unitById, currentUnit, selectedUnit, aliveOf } from './state.js';
import { terrainAt, terrainLabel } from './terrain.js';
import { previewAttack, canAttack } from './combat.js';
import { abilityReady } from './abilities.js';

export function el(id) {
  return document.getElementById(id);
}

export function renderTurnOrder(game) {
  const bar = el('turn-order');
  if (!bar) return;
  bar.innerHTML = '';
  game.order.forEach((id, i) => {
    const u = unitById(game, id);
    if (!u || !u.alive) return;
    const chip = document.createElement('div');
    chip.className = 'turn-chip' + (i === game.orderIndex ? ' current' : '') + (u.team === TEAM_PLAYER ? ' ally' : ' foe');
    chip.textContent = u.glyph + ' ' + u.name + ' (' + u.hp + ')';
    chip.title = u.name + ' — ' + u.kind + ', HP ' + u.hp + '/' + u.maxHp;
    bar.appendChild(chip);
  });
  const round = el('round-label');
  if (round) round.textContent = 'Round ' + game.round + ' · ' + game.mission.name;
}

export function renderUnitCard(game) {
  const card = el('unit-card');
  if (!card) return;
  const u = selectedUnit(game) || currentUnit(game);
  if (!u) { card.innerHTML = '<p class="muted">No unit selected.</p>'; return; }
  const t = terrainAt(game.terrain, u.x, u.y);
  const ab = u.ability;
  card.innerHTML =
    '<h3 style="color:' + u.color + '">' + u.glyph + ' ' + u.name + ' — ' + u.kind + '</h3>' +
    '<p>HP <b>' + u.hp + ' / ' + u.maxHp + '</b> · Move ' + u.move + ' · Range ' + u.range +
    ' · Dmg ' + u.damage + ' · Def ' + u.defense + (u.shielded ? ' (+Shieldwall)' : '') +
    (u.burning ? ' · <span style="color:#fb923c">BURNING</span>' : '') + '</p>' +
    '<p class="muted">Standing on ' + t.name + ' — ' + terrainLabel(t.id) + '</p>' +
    (ab ? '<p><b>Ability: ' + ab.name + '</b> ' + (ab.cdLeft > 0 ? '(cooldown ' + ab.cdLeft + ')' : '(ready — press A)') + '<br><span class="muted">' + ab.text + '</span></p>' : '') +
    '<p class="muted">' + (u.hasActed ? 'Done this turn.' : u.hasMoved ? 'Moved — one action left.' : 'Ready: move + one action.') + '</p>';
}

export function renderPreview(game) {
  const box = el('damage-preview');
  if (!box) return;
  const attacker = selectedUnit(game);
  const hover = game.hover ? game.units.find((u) => u.alive && u.x === game.hover.x && u.y === game.hover.y) : null;
  if (!attacker || !hover || hover.team === attacker.team || !canAttack(game, attacker, hover)) {
    box.innerHTML = '<span class="muted">Hover an enemy in range to see the damage preview.</span>';
    box.classList.remove('hot');
    return;
  }
  const p = previewAttack(game, attacker, hover);
  box.classList.add('hot');
  box.innerHTML = '<b>' + attacker.name + ' → ' + hover.name + '</b> — <b>' + p.damage + ' dmg</b> · ' +
    p.chance + '% hit · ' + p.critChance + '% crit' +
    (p.reasons.length ? '<br><span class="muted">' + p.reasons.join(' · ') + '</span>' : '');
}

export function renderLog(game) {
  const box = el('battle-log');
  if (!box) return;
  box.innerHTML = game.log.slice(-14).map((l) => '<div>' + escapeHtml(l) + '</div>').join('');
  box.scrollTop = box.scrollHeight;
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renderAbilities(game, onAbility) {
  const box = el('ability-bar');
  if (!box) return;
  const u = selectedUnit(game);
  box.innerHTML = '';
  if (!u || !u.ability) {
    box.innerHTML = '<span class="muted">Select a Warden to use its ability.</span>';
    return;
  }
  const btn = document.createElement('button');
  btn.className = 'btn ability-btn';
  btn.disabled = !abilityReady(u);
  btn.textContent = u.ability.name + (u.ability.cdLeft > 0 ? ' (' + u.ability.cdLeft + ')' : ' [A]');
  btn.title = u.ability.text;
  btn.onclick = () => onAbility && onAbility(u);
  box.appendChild(btn);
  const hint = document.createElement('span');
  hint.className = 'muted';
  hint.textContent = ' ' + u.ability.text;
  box.appendChild(hint);
}

export function renderCounts(game) {
  const c = el('force-counts');
  if (c) {
    c.textContent = 'Wardens ' + aliveOf(game, TEAM_PLAYER).length + ' / 6 · Fiends ' + aliveOf(game, 'cinder').length + ' left · Kills ' + game.kills;
  }
}

export function renderEndOverlay(game) {
  const overlay = el('end-overlay');
  if (!overlay) return;
  if (game.phase === 'victory') {
    overlay.classList.remove('hidden');
    el('end-title').textContent = '🏆 VICTORY';
    el('end-title').style.color = '#ffd166';
    el('end-text').textContent = game.mission.name + ' is won — all fiends routed in round ' + game.round +
      '. Kills: ' + game.kills + '. ' +
      (game.missionId < 3 ? 'Press Next Mission to keep the campaign going.' : 'Campaign complete — the Emberwardens hold the Cinder Throne!');
    el('next-mission-btn').classList.toggle('hidden', game.missionId >= 3);
    el('end-overlay').dataset.result = 'victory';
  } else if (game.phase === 'defeat') {
    overlay.classList.remove('hidden');
    el('end-title').textContent = '💀 DEFEAT';
    el('end-title').style.color = '#e5484d';
    el('end-text').textContent = 'The last Warden has fallen in round ' + game.round + '. The embers fade... try a different plan.';
    el('next-mission-btn').classList.add('hidden');
    el('end-overlay').dataset.result = 'defeat';
  } else {
    overlay.classList.add('hidden');
    delete el('end-overlay').dataset.result;
  }
}

export function renderAll(game, onAbility) {
  renderTurnOrder(game);
  renderUnitCard(game);
  renderPreview(game);
  renderLog(game);
  renderAbilities(game, onAbility);
  renderCounts(game);
  renderEndOverlay(game);
}
