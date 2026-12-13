// Emberfall Tactics — particles and floating combat text, drawn on the board
// canvas. Pure visual juice: sparks, embers, heal motes, damage numbers.

import { TILE } from './constants.js';

export function updateParticles(game, dt) {
  for (const p of game.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 160 * dt;
  }
  game.particles = game.particles.filter((p) => p.life > 0);
  for (const f of game.floats) {
    f.life -= dt * 0.9;
    f.y -= 26 * dt;
  }
  game.floats = game.floats.filter((f) => f.life > 0);
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 14);
}

export function drawParticles(ctx, game) {
  for (const p of game.particles) {
    const a = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * a + 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px system-ui, sans-serif';
  for (const f of game.floats) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    ctx.fillStyle = f.color;
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.lineWidth = 3;
    const px = (f.x + 0.5) * TILE;
    const py = f.y * TILE + 20;
    ctx.strokeText(f.text, px, py);
    ctx.fillText(f.text, px, py);
  }
  ctx.globalAlpha = 1;
}

// Ambient ember motes drifting up from the lava, for a living board.
export function spawnAmbient(game) {
  if (game.particles.length > 220) return;
  const x = Math.random() * 768;
  const y = 576;
  game.particles.push({
    x, y,
    vx: (Math.random() - 0.5) * 12, vy: -18 - Math.random() * 26,
    life: 2 + Math.random() * 2, maxLife: 4, size: 1 + Math.random() * 2,
    color: Math.random() < 0.5 ? '#fb923c' : '#fbbf24',
  });
}
