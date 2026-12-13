// Emberfall Tactics — board renderer: terrain, overlays, units, cursor.
// Everything is drawn with canvas shapes, so the game needs no image files.

import { COLS, ROWS, TILE, COLORS, BOARD_W } from './constants.js';
import { terrainAt } from './terrain.js';
import { drawParticles } from './particles.js';
import { hpBarColor } from './utils.js';

function drawTerrainTile(ctx, terrain, x, y, time) {
  const t = terrainAt(terrain, x, y);
  const px = x * TILE;
  const py = y * TILE;
  if (t.id === 'plain') {
    ctx.fillStyle = (x + y) % 2 === 0 ? '#2b2320' : '#2e2622';
    ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.fillRect(px + 6, py + 8, 10, 2);
    ctx.fillRect(px + 34, py + 40, 14, 2);
  } else if (t.id === 'forest') {
    ctx.fillStyle = '#1d2f1a';
    ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = '#2e5a26';
    ctx.beginPath();
    ctx.moveTo(px + 14, py + 48); ctx.lineTo(px + 32, py + 14); ctx.lineTo(px + 50, py + 48);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3f7a33';
    ctx.beginPath();
    ctx.moveTo(px + 22, py + 40); ctx.lineTo(px + 32, py + 20); ctx.lineTo(px + 42, py + 40);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a3d24';
    ctx.fillRect(px + 29, py + 46, 6, 12);
  } else if (t.id === 'high') {
    ctx.fillStyle = '#4a3626';
    ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = '#6b4f33';
    ctx.beginPath();
    ctx.moveTo(px + 6, py + 52); ctx.lineTo(px + 32, py + 18); ctx.lineTo(px + 58, py + 52);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#a9805a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px + 20, py + 34); ctx.lineTo(px + 32, py + 22); ctx.lineTo(px + 44, py + 34);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('▲', px + 4, py + 14);
  } else if (t.id === 'lava') {
    const pulse = 0.5 + 0.5 * Math.sin(time / 350 + x * 1.3 + y);
    ctx.fillStyle = '#3a0d05';
    ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = 'rgba(249, 115, 22,' + (0.55 + 0.35 * pulse) + ')';
    ctx.beginPath();
    ctx.ellipse(px + 32, py + 32, 24, 12 + 4 * pulse, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.ellipse(px + 32, py + 32, 10, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (t.id === 'water') {
    const w = 0.5 + 0.5 * Math.sin(time / 500 + x + y * 0.7);
    ctx.fillStyle = '#0b2536';
    ctx.fillRect(px, py, TILE, TILE);
    ctx.strokeStyle = 'rgba(56, 189, 248,' + (0.35 + 0.3 * w) + ')';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(px + 8, py + 16 + i * 16);
      ctx.quadraticCurveTo(px + 24, py + 10 + i * 16, px + 40, py + 16 + i * 16);
      ctx.quadraticCurveTo(px + 50, py + 22 + i * 16, px + 56, py + 16 + i * 16);
      ctx.stroke();
    }
  }
}

function drawUnit(ctx, game, u, time) {
  const cx = (u.x + 0.5) * TILE;
  const cy = (u.y + 0.5) * TILE;
  const bob = u.team === 'ember' ? Math.sin(time / 300 + u.x) * 1.5 : 0;
  const r = u.kind === 'magmabrute' ? 24 : 20;
  // Team ring.
  ctx.beginPath();
  ctx.arc(cx, cy + bob, r + 4, 0, Math.PI * 2);
  ctx.fillStyle = u.team === 'ember' ? 'rgba(255, 179, 71, 0.25)' : 'rgba(229, 72, 77, 0.25)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = u.team === 'ember' ? COLORS.player : COLORS.enemy;
  ctx.stroke();
  // Body.
  ctx.beginPath();
  ctx.arc(cx, cy + bob, r, 0, Math.PI * 2);
  ctx.fillStyle = u.color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.stroke();
  // Glyph.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold ' + (u.kind === 'magmabrute' ? 24 : 20) + 'px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(u.glyph, cx, cy + bob + 1);
  // Status marks: a small drawn flame for burning, a gold ring for shielded.
  if (u.burning > 0) {
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.moveTo(cx + r - 6, cy + bob - r + 10);
    ctx.quadraticCurveTo(cx + r - 12, cy + bob - r - 2, cx + r - 2, cy + bob - r - 6);
    ctx.quadraticCurveTo(cx + r + 4, cy + bob - r + 2, cx + r - 2, cy + bob - r + 10);
    ctx.closePath();
    ctx.fill();
  }
  if (u.shielded) {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy + bob, r + 8, 0, Math.PI * 2);
    ctx.stroke();
  }
  // HP bar.
  const bw = 44;
  const bx = cx - bw / 2;
  const by = cy + r + 7;
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(bx - 1, by - 1, bw + 2, 7);
  ctx.fillStyle = hpBarColor(u.hp, u.maxHp);
  ctx.fillRect(bx, by, bw * (u.hp / u.maxHp), 5);
  // Name label: short name only, clamped inside the board. Skip it when
  // another unit stands directly below, so labels never collide. Enemies use
  // a short board name (Fiend / Brute / Spitter) to fit their tile.
  const below = game.units.some((o) => o.alive && o !== u && o.x === u.x && o.y === u.y + 1);
  if (!below) {
    const shortNames = { Cinderfiend: 'Fiend', 'Magma Brute': 'Brute', Ashspitter: 'Spitter' };
    const label = u.team === 'ember' ? u.name : (shortNames[u.name] || u.name);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px system-ui, sans-serif';
    const labelX = Math.max(30, Math.min(BOARD_W - 30, cx));
    ctx.fillText(label, labelX, by + 16);
  }
  ctx.textBaseline = 'alphabetic';
}

export function renderBoard(ctx, game, time) {
  ctx.save();
  if (game.shake > 0) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  }
  // Terrain.
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) drawTerrainTile(ctx, game.terrain, x, y, time);
  }
  // Burning ground.
  for (const b of game.burnTiles) {
    ctx.fillStyle = 'rgba(249, 115, 22, 0.35)';
    ctx.fillRect(b.x * TILE, b.y * TILE, TILE, TILE);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', (b.x + 0.5) * TILE, (b.y + 0.5) * TILE + 6);
  }
  // Move overlay (blue), attack overlay (red), ability overlay (purple).
  for (const k of game.moveTiles.keys()) {
    const [x, y] = k.split(',').map(Number);
    ctx.fillStyle = COLORS.move;
    ctx.fillRect(x * TILE + 2, y * TILE + 2, TILE - 4, TILE - 4);
    ctx.strokeStyle = COLORS.moveEdge;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x * TILE + 2, y * TILE + 2, TILE - 4, TILE - 4);
  }
  for (const k of game.attackTiles.keys()) {
    const [x, y] = k.split(',').map(Number);
    ctx.fillStyle = COLORS.attack;
    ctx.fillRect(x * TILE + 2, y * TILE + 2, TILE - 4, TILE - 4);
    ctx.strokeStyle = COLORS.attackEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(x * TILE + 2, y * TILE + 2, TILE - 4, TILE - 4);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✕', (x + 0.5) * TILE, (y + 0.5) * TILE + 6);
  }
  for (const k of game.abilityTiles.keys()) {
    const [x, y] = k.split(',').map(Number);
    if (game.moveTiles.has(k) || game.attackTiles.has(k)) continue;
    ctx.fillStyle = COLORS.ability;
    ctx.fillRect(x * TILE + 2, y * TILE + 2, TILE - 4, TILE - 4);
    ctx.strokeStyle = COLORS.abilityEdge;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x * TILE + 2, y * TILE + 2, TILE - 4, TILE - 4);
  }
  // Grid lines.
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  for (let x = 0; x <= COLS; x++) {
    ctx.beginPath(); ctx.moveTo(x * TILE, 0); ctx.lineTo(x * TILE, ROWS * TILE); ctx.stroke();
  }
  for (let y = 0; y <= ROWS; y++) {
    ctx.beginPath(); ctx.moveTo(0, y * TILE); ctx.lineTo(COLS * TILE, y * TILE); ctx.stroke();
  }
  // Units, selected last so its ring sits on top.
  const selected = game.units.find((u) => u.id === game.selectedId);
  for (const u of game.units) {
    if (u.alive && u !== selected) drawUnit(ctx, game, u, time);
  }
  if (selected && selected.alive) {
    ctx.strokeStyle = COLORS.selected;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc((selected.x + 0.5) * TILE, (selected.y + 0.5) * TILE, 27, 0, Math.PI * 2);
    ctx.stroke();
    drawUnit(ctx, game, selected, time);
  }
  // Cursor.
  ctx.strokeStyle = COLORS.cursor;
  ctx.lineWidth = 2;
  ctx.strokeRect(game.cursor.x * TILE + 1, game.cursor.y * TILE + 1, TILE - 2, TILE - 2);
  drawParticles(ctx, game);
  ctx.restore();
}
