// Emberfall Tactics — bootstrap: create the game, wire the board, HUD and
// input, run the render loop, and drive ?shot= / ?autoplay= modes.
// Static files only: no network requests, no external fonts or libraries.

import { TILE, BOARD_W, BOARD_H } from './constants.js';
import { createGame, checkEnd, unitById } from './state.js';
import { renderBoard } from './render.js';
import { renderAll, el } from './ui.js';
import { clickTile, handleKey, refreshOverlays, armAbility, boardPosFromEvent } from './input.js';
import { endUnitTurn, runEnemyPhase, endPlayerTurn } from './turns.js';
import { updateParticles, spawnAmbient } from './particles.js';
import { sfx, startDrone, stopDrone } from './audio.js';
import { runAutopilot } from './autopilot.js';
import { applyShot } from './shots.js';
import { howToPlayHtml } from './howto.js';

const params = new URLSearchParams(location.search);
const shotParam = parseInt(params.get('shot') || '0', 10);
const autoplay = params.get('autoplay') === '1';
const missionParam = parseInt(params.get('mission') || '1', 10);

let game = createGame(missionParam, 20261213);
if (shotParam >= 1 && shotParam <= 4) {
  game = applyShot(game, shotParam);
  game.shotMode = shotParam;
}
game.autoplay = autoplay;

const canvas = el('board');
const ctx = canvas.getContext('2d');
canvas.width = BOARD_W;
canvas.height = BOARD_H;

let lastTime = performance.now();

function render() {
  renderAll(game, (u) => armAbility(game, u, render));
  refreshOverlays(game);
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  updateParticles(game, dt);
  if (Math.random() < 0.12) spawnAmbient(game);
  renderBoard(ctx, game, now);
  if (game.shotMode === 2) {
    // Keep the Ignite burst visible for the screenshot: refresh fading particles.
    if (game.particles.length < 10) {
      for (let i = 0; i < 12; i++) {
        game.particles.push({
          x: 8.5 * TILE + (Math.random() - 0.5) * 150,
          y: 4.5 * TILE + (Math.random() - 0.5) * 110,
          vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 40,
          life: 1.2, maxLife: 1.2, size: 3 + Math.random() * 4,
          color: i % 2 ? '#fb923c' : '#fde68a',
        });
      }
    }
  }
  requestAnimationFrame(frame);
}

function advanceAfterAction(unit) {
  endUnitTurn(game, unit);
  render();
  if (game.phase === 'enemy' && !game.result) {
    runEnemyPhase(game, render).then(() => {
      render();
      if (game.result) sfx(game.result === 'victory' ? 'victory' : 'defeat', game.muted);
    });
  } else if (game.result) {
    sfx(game.result === 'victory' ? 'victory' : 'defeat', game.muted);
  }
}
game._advanceTurn = advanceAfterAction;

function endTurn() {
  if (game.phase !== 'player' || game.result) return;
  endPlayerTurn(game);
  render();
  if (game.phase === 'enemy' && !game.result) {
    runEnemyPhase(game, render).then(() => {
      render();
      if (game.result) sfx(game.result === 'victory' ? 'victory' : 'defeat', game.muted);
    });
  }
}

function nextUnit() {
  const order = game.order;
  const start = order.indexOf(game.selectedId);
  for (let i = 1; i <= order.length; i++) {
    const u = unitById(game, order[(start + i) % order.length]);
    if (u && u.alive && u.team === 'ember' && !u.hasActed) {
      game.selectedId = u.id;
      game.cursor = { x: u.x, y: u.y };
      sfx('select', game.muted);
      refreshOverlays(game);
      render();
      return;
    }
  }
}

function restartMission() {
  const keepShot = game.shotMode;
  game = createGame(game.missionId, 20261213);
  if (keepShot) {
    game = applyShot(game, keepShot);
    game.shotMode = keepShot;
  }
  game.autoplay = autoplay;
  game._advanceTurn = advanceAfterAction;
  el('end-overlay').classList.add('hidden');
  document.title = 'EMBERFALL TACTICS';
  const res = el('game-result');
  if (res) res.textContent = '';
  render();
}

function toggleHelp() {
  const modal = el('help-modal');
  modal.classList.toggle('hidden');
}

function toggleMute() {
  game.muted = !game.muted;
  if (game.muted) stopDrone();
  else startDrone(false);
  const btn = el('mute-btn');
  if (btn) btn.textContent = game.muted ? '🔇 Sound: Off' : '🔊 Sound: On';
}

// Board mouse input.
canvas.addEventListener('click', (e) => {
  const pos = boardPosFromEvent(e, canvas);
  startDrone(game.muted);
  clickTile(game, pos.x, pos.y, render);
  render();
});
canvas.addEventListener('mousemove', (e) => {
  const pos = boardPosFromEvent(e, canvas);
  game.hover = pos;
  game.cursor = pos;
  renderPreviewOnly();
});
function renderPreviewOnly() {
  // Light refresh of the preview box without rebuilding the whole HUD.
  render();
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') e.preventDefault();
  startDrone(game.muted);
  handleKey(game, e, {
    onUpdate: render,
    endTurn,
    nextUnit,
    toggleHelp,
    toggleMute,
    restart: restartMission,
  });
  render();
});

// Header buttons.
el('end-turn-btn').addEventListener('click', () => { startDrone(game.muted); endTurn(); });
el('help-btn').addEventListener('click', toggleHelp);
el('help-close').addEventListener('click', toggleHelp);
el('mute-btn').addEventListener('click', toggleMute);
el('restart-btn').addEventListener('click', restartMission);
el('restart-btn-2').addEventListener('click', restartMission);
el('next-mission-btn').addEventListener('click', () => {
  const next = game.missionId + 1;
  if (next > 3) return;
  game = createGame(next, 20261213 + next);
  game._advanceTurn = advanceAfterAction;
  game.autoplay = autoplay;
  el('end-overlay').classList.add('hidden');
  document.title = 'EMBERFALL TACTICS';
  render();
});

// Help content.
el('help-body').innerHTML = howToPlayHtml();

// First paint, then the loop.
refreshOverlays(game);
render();
requestAnimationFrame(frame);

if (autoplay) {
  game.autoplay = true;
  setTimeout(() => runAutopilot(game, render), 600);
}
